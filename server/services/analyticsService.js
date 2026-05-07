import Attendance from "../models/Attendance.js";
import Lecture from "../models/Lecture.js";

const SAFE_THRESHOLD = 85;
const RISK_THRESHOLD = 75;

export const normalizePercentage = (value) => Number(value.toFixed(2));

export const statusFromPercentage = (percentage) => {
  if (percentage < RISK_THRESHOLD) return "At Risk";
  if (percentage < SAFE_THRESHOLD) return "Warning";
  return "Safe";
};

export const classesNeededForThreshold = (attended, total, threshold = RISK_THRESHOLD) => {
  const pct = total === 0 ? 0 : (attended / total) * 100;
  if (pct >= threshold) return 0;
  const numerator = (threshold / 100) * total - attended;
  const denominator = 1 - threshold / 100;
  return Math.max(0, Math.ceil(numerator / denominator));
};

export const predictFuturePercentage = (attended, total, futureLectures = 5, expectedPresenceRate = 0.8) => {
  const projectedPresent = attended + Math.round(futureLectures * expectedPresenceRate);
  const projectedTotal = total + futureLectures;
  if (projectedTotal <= 0) return 0;
  return normalizePercentage((projectedPresent / projectedTotal) * 100);
};

export const trendFromRecords = (records, sampleSize = 5) => {
  if (!Array.isArray(records) || records.length < sampleSize * 2) return "Stable";

  const normalize = (arr) => {
    if (arr.length === 0) return 0;
    const present = arr.filter((r) => r.status === "Present").length;
    return present / arr.length;
  };

  const previous = records.slice(-(sampleSize * 2), -sampleSize);
  const current = records.slice(-sampleSize);

  const previousRate = normalize(previous);
  const currentRate = normalize(current);

  if (currentRate > previousRate) return "Improving";
  if (currentRate < previousRate) return "Declining";
  return "Stable";
};

export const buildSubjectAnalytics = ({ subjectName, attendanceRecords, trendSampleSize = 5 }) => {
  const sorted = [...attendanceRecords].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const total = sorted.length;
  const attended = sorted.filter((record) => record.status === "Present").length;
  const percentage = total === 0 ? 0 : normalizePercentage((attended / total) * 100);

  return {
    subject: subjectName,
    total,
    attended,
    percentage,
    classesNeeded: classesNeededForThreshold(attended, total, RISK_THRESHOLD),
    status: statusFromPercentage(percentage),
    trend: trendFromRecords(sorted, trendSampleSize),
    prediction: {
      next5LecturesAt80pct: predictFuturePercentage(attended, total, 5, 0.8),
      next10LecturesAt80pct: predictFuturePercentage(attended, total, 10, 0.8),
    },
  };
};

export const getStudentSubjectSummary = async (studentId, subjectId, trendSampleSize = 5) => {
  const records = await Attendance.find({ studentId, subjectId }).sort({ createdAt: 1 });
  const lectureCount = await Lecture.countDocuments({ subjectId });
  const attended = records.filter((record) => record.status === "Present").length;
  const total = records.length;
  const percentage = total === 0 ? 0 : normalizePercentage((attended / total) * 100);

  return {
    lectureCount,
    total,
    attended,
    percentage,
    classesNeeded: classesNeededForThreshold(attended, total, RISK_THRESHOLD),
    status: statusFromPercentage(percentage),
    trend: trendFromRecords(records, trendSampleSize),
    prediction: {
      next5LecturesAt80pct: predictFuturePercentage(attended, total, 5, 0.8),
      next10LecturesAt80pct: predictFuturePercentage(attended, total, 10, 0.8),
    },
  };
};

export const generateWeeklyBand = (rows) => {
  const grouped = {};
  rows.forEach((item) => {
    const week = new Date(item.date);
    const day = week.getUTCDay();
    const diffToMonday = (day + 6) % 7;
    week.setUTCDate(week.getUTCDate() - diffToMonday);
    week.setUTCHours(0, 0, 0, 0);
    const key = week.toISOString().split("T")[0];
    if (!grouped[key]) grouped[key] = { present: 0, total: 0 };
    grouped[key].total += 1;
    if (item.status === "Present") grouped[key].present += 1;
  });

  return Object.entries(grouped)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([weekStart, data]) => ({
      weekStart,
      percentage: data.total === 0 ? 0 : normalizePercentage((data.present / data.total) * 100),
      total: data.total,
      present: data.present,
    }));
};

// ─── Extended Analytics: Streak Calculation ────────────────────────────

export const calculateStreaks = (records) => {
  if (!records || records.length === 0) return { currentStreak: 0, maxStreak: 0, consistency: 0 };

  const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  for (const record of sorted) {
    if (record.status === "Present") {
      tempStreak += 1;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }
  currentStreak = tempStreak;

  const totalPresent = sorted.filter((r) => r.status === "Present").length;
  const consistency = sorted.length === 0 ? 0 : normalizePercentage((totalPresent / sorted.length) * 100);

  return { currentStreak, maxStreak, consistency };
};

// ─── Extended Analytics: Heatmap Data ──────────────────────────────────

export const generateHeatmapData = (records) => {
  const heatmap = {};

  records.forEach((record) => {
    const dateKey = new Date(record.createdAt).toISOString().split("T")[0];
    if (!heatmap[dateKey]) heatmap[dateKey] = { present: 0, absent: 0, total: 0 };
    heatmap[dateKey].total += 1;
    if (record.status === "Present") {
      heatmap[dateKey].present += 1;
    } else {
      heatmap[dateKey].absent += 1;
    }
  });

  return Object.entries(heatmap)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, data]) => ({
      date,
      present: data.present,
      absent: data.absent,
      total: data.total,
      percentage: data.total === 0 ? 0 : normalizePercentage((data.present / data.total) * 100),
    }));
};

// ─── Extended Analytics: Goal Progress ─────────────────────────────────

export const goalProgressCalculator = (attended, total, target = 85) => {
  const currentPercentage = total === 0 ? 0 : normalizePercentage((attended / total) * 100);

  if (currentPercentage >= target) {
    // Calculate how many classes can be missed and still stay at target
    const canMiss = Math.floor((attended - (target / 100) * total) / (target / 100));
    return {
      currentPercentage,
      target,
      onTrack: true,
      classesNeeded: 0,
      canMiss: Math.max(0, canMiss),
      message: `On track! You can miss up to ${Math.max(0, canMiss)} more classes.`,
    };
  }

  const needed = classesNeededForThreshold(attended, total, target);
  return {
    currentPercentage,
    target,
    onTrack: false,
    classesNeeded: needed,
    canMiss: 0,
    message: `You need ${needed} more consecutive present lectures to reach ${target}%.`,
  };
};

// ─── Extended Analytics: Monthly Trend ─────────────────────────────────

export const generateMonthlyTrend = (records) => {
  const grouped = {};

  records.forEach((record) => {
    const date = new Date(record.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (!grouped[key]) grouped[key] = { present: 0, total: 0 };
    grouped[key].total += 1;
    if (record.status === "Present") grouped[key].present += 1;
  });

  return Object.entries(grouped)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, data]) => ({
      month,
      percentage: data.total === 0 ? 0 : normalizePercentage((data.present / data.total) * 100),
      total: data.total,
      present: data.present,
    }));
};

// ─── Extended Analytics: Class Ranking ──────────────────────────────────

export const assignMedal = (rank) => {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
};

