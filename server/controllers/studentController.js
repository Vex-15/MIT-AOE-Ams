import Attendance from "../models/Attendance.js";
import Enrollment from "../models/Enrollment.js";
import Subject from "../models/Subject.js";
import AttendanceGoal from "../models/AttendanceGoal.js";
import {
  buildSubjectAnalytics,
  generateWeeklyBand,
  getStudentSubjectSummary,
  predictFuturePercentage,
  calculateStreaks,
  generateHeatmapData,
  goalProgressCalculator,
  assignMedal,
  statusFromPercentage,
} from "../services/analyticsService.js";

const getStudentEnrollmentsWithSubjects = async (studentId) => {
  return Enrollment.find({ studentId }).populate("subjectId", "name code");
};

export const getStudentAnalytics = async (req, res) => {
  try {
    const studentId = req.user._id;
    const enrollments = await getStudentEnrollmentsWithSubjects(studentId);

    const analytics = await Promise.all(
      enrollments
        .filter((enrollment) => enrollment.subjectId)
        .map(async (enrollment) => {
          const attendanceRecords = await Attendance.find({
            studentId,
            subjectId: enrollment.subjectId._id,
          }).sort({ createdAt: 1 });

          return buildSubjectAnalytics({
            subjectName: enrollment.subjectId.name,
            attendanceRecords,
          });
        })
    );

    return res.json(analytics);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;
    const enrollments = await getStudentEnrollmentsWithSubjects(studentId);

    const subjectStats = await Promise.all(
      enrollments
        .filter((enrollment) => enrollment.subjectId)
        .map(async (enrollment) => {
          const records = await Attendance.find({
            studentId,
            subjectId: enrollment.subjectId._id,
          }).sort({ createdAt: 1 });

          return {
            subjectId: enrollment.subjectId._id,
            code: enrollment.subjectId.code,
            ...buildSubjectAnalytics({
              subjectName: enrollment.subjectId.name,
              attendanceRecords: records,
            }),
          };
        })
    );

    const totalAttended = subjectStats.reduce((acc, item) => acc + item.attended, 0);
    const totalClasses = subjectStats.reduce((acc, item) => acc + item.total, 0);
    const overallPercentage = totalClasses === 0 ? 0 : Number(((totalAttended / totalClasses) * 100).toFixed(2));

    const history = await Attendance.find({ studentId })
      .populate("lectureId", "date")
      .sort({ createdAt: -1 })
      .limit(100)
      .select("status lectureId");

    const weeklyTrend = generateWeeklyBand(
      history
        .filter((entry) => entry.lectureId?.date)
        .map((entry) => ({
          date: entry.lectureId.date,
          status: entry.status,
        }))
    );

    return res.json({
      studentId,
      summary: {
        totalSubjects: subjectStats.length,
        totalAttended,
        totalClasses,
        overallPercentage,
      },
      weeklyTrend,
      subjectStats,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSubjectDetail = async (req, res) => {
  try {
    const studentId = req.user._id;
    const subjectId = req.params.id;

    const subject = await Subject.findById(subjectId).select("name code");
    if (!subject) return res.status(404).json({ message: "Subject not found" });

    const attendanceRecords = await Attendance.find({ studentId, subjectId })
      .populate("lectureId", "date startTime endTime topic")
      .sort({ createdAt: -1 });

    const summary = await getStudentSubjectSummary(studentId, subjectId);

    return res.json({
      subject,
      summary,
      records: attendanceRecords,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAttendanceHistory = async (req, res) => {
  try {
    const studentId = req.user._id;

    const history = await Attendance.find({ studentId })
      .populate("subjectId", "name code")
      .populate("lectureId", "date startTime endTime")
      .sort({ createdAt: -1 })
      .limit(200);

    const formatted = history.map((row) => ({
      _id: row._id,
      subject: row.subjectId?.name || "Unknown",
      subjectCode: row.subjectId?.code || "",
      date: row.lectureId?.date || row.createdAt,
      startTime: row.lectureId?.startTime || "",
      endTime: row.lectureId?.endTime || "",
      status: row.status,
    }));

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const simulateWhatIf = async (req, res) => {
  try {
    const studentId = req.user._id;
    const { subjectId, futureClasses = 0, expectedPresenceRate = 1 } = req.body;

    if (!subjectId) return res.status(400).json({ message: "subjectId is required" });

    const subject = await Subject.findById(subjectId).select("name code");
    if (!subject) return res.status(404).json({ message: "Subject not found" });

    const records = await Attendance.find({ studentId, subjectId });
    const total = records.length;
    const attended = records.filter((row) => row.status === "Present").length;
    const currentPercentage = total === 0 ? 0 : Number(((attended / total) * 100).toFixed(2));

    const parsedFuture = Math.max(0, Number(futureClasses));
    const parsedRate = Math.min(1, Math.max(0, Number(expectedPresenceRate)));

    const predictedPercentage = predictFuturePercentage(attended, total, parsedFuture, parsedRate);

    return res.json({
      subject,
      current: {
        total,
        attended,
        percentage: currentPercentage,
      },
      simulation: {
        futureClasses: parsedFuture,
        expectedPresenceRate: parsedRate,
        predictedPercentage,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── New: Attendance Heatmap ───────────────────────────────────────────

export const getAttendanceHeatmap = async (req, res) => {
  try {
    const studentId = req.user._id;
    const records = await Attendance.find({ studentId }).sort({ createdAt: 1 });
    const heatmap = generateHeatmapData(records);
    return res.json(heatmap);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── New: Attendance Streaks ───────────────────────────────────────────

export const getAttendanceStreaks = async (req, res) => {
  try {
    const studentId = req.user._id;
    const records = await Attendance.find({ studentId }).sort({ createdAt: 1 });
    const streaks = calculateStreaks(records);
    return res.json(streaks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── New: Attendance Goal ──────────────────────────────────────────────

export const getAttendanceGoals = async (req, res) => {
  try {
    const studentId = req.user._id;
    const goals = await AttendanceGoal.find({ studentId }).populate("subjectId", "name code");
    const enrollments = await getStudentEnrollmentsWithSubjects(studentId);

    const result = await Promise.all(
      goals.map(async (goal) => {
        const records = await Attendance.find({
          studentId,
          ...(goal.subjectId ? { subjectId: goal.subjectId._id } : {}),
        });
        const attended = records.filter((r) => r.status === "Present").length;
        const total = records.length;
        const progress = goalProgressCalculator(attended, total, goal.targetPercentage);

        return {
          _id: goal._id,
          subjectId: goal.subjectId?._id || null,
          subjectName: goal.subjectId?.name || "Overall",
          targetPercentage: goal.targetPercentage,
          ...progress,
        };
      })
    );

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const setAttendanceGoal = async (req, res) => {
  try {
    const studentId = req.user._id;
    const { subjectId = null, targetPercentage = 85 } = req.body;
    const target = Math.min(100, Math.max(50, Number(targetPercentage)));

    const goal = await AttendanceGoal.findOneAndUpdate(
      { studentId, subjectId: subjectId || null },
      { targetPercentage: target },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(201).json(goal);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── New: Student Leaderboard View ─────────────────────────────────────

export const getStudentLeaderboard = async (req, res) => {
  try {
    const studentId = req.user._id;
    const { subjectId } = req.query;

    const enrollmentFilter = subjectId ? { subjectId } : {};
    const enrollments = await Enrollment.find(enrollmentFilter)
      .populate("studentId", "name email")
      .populate("subjectId", "name");

    // Build per-student aggregate across their enrollments
    const studentMap = new Map();

    for (const enrollment of enrollments) {
      if (!enrollment.studentId || !enrollment.subjectId) continue;
      const sid = String(enrollment.studentId._id);

      if (!studentMap.has(sid)) {
        studentMap.set(sid, {
          studentId: enrollment.studentId._id,
          name: enrollment.studentId.name,
          email: enrollment.studentId.email,
          attended: 0,
          total: 0,
        });
      }

      const records = await Attendance.find({
        studentId: enrollment.studentId._id,
        subjectId: enrollment.subjectId._id,
      });

      const entry = studentMap.get(sid);
      entry.total += records.length;
      entry.attended += records.filter((r) => r.status === "Present").length;
    }

    const rankings = Array.from(studentMap.values())
      .map((entry) => ({
        ...entry,
        percentage: entry.total === 0 ? 0 : Number(((entry.attended / entry.total) * 100).toFixed(2)),
        status: statusFromPercentage(entry.total === 0 ? 0 : (entry.attended / entry.total) * 100),
      }))
      .sort((a, b) => b.percentage - a.percentage || b.attended - a.attended);

    const withRanks = rankings.map((entry, index) => ({
      ...entry,
      rank: index + 1,
      medal: assignMedal(index + 1),
      isCurrentUser: String(entry.studentId) === String(studentId),
    }));

    const myRank = withRanks.find((e) => e.isCurrentUser);

    return res.json({
      leaderboard: withRanks.slice(0, 20),
      myRank: myRank || null,
      totalStudents: withRanks.length,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
