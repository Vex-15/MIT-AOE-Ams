import { useState, useEffect, useCallback } from "react";
import { Users, AlertCircle, CheckCircle2, TrendingUp, Calendar, ChevronRight, Activity, Filter, Download, UserCheck, UserX, ClipboardCheck } from "lucide-react";
import { motion } from "framer-motion";
import { teacherApi } from "../services/api";

const TeacherDashboard = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [markingDate, setMarkingDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [atRiskStudents, setAtRiskStudents] = useState([]);
  const [lectureStats, setLectureStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async (subjectId) => {
    if (!subjectId) return;
    try { const { data } = await teacherApi.getAnalytics(subjectId); setAnalytics(data); } catch (err) { console.error(err); }
  }, []);

  const fetchStudents = useCallback(async (subjectId) => {
    if (!subjectId) return;
    try { const { data } = await teacherApi.getStudents(subjectId); setStudents(data); setAttendanceData(data.map(s => ({ id: s._id, status: "Present" }))); } catch (err) { console.error(err); }
  }, []);

  const fetchAtRisk = useCallback(async (subjectId) => {
    if (!subjectId) return;
    try { const { data } = await teacherApi.getAtRisk(subjectId); setAtRiskStudents(data?.students || []); } catch (err) { console.error(err); }
  }, []);

  const fetchLectureStats = useCallback(async (subjectId) => {
    if (!subjectId) return;
    try { const { data } = await teacherApi.getLectures(subjectId); setLectureStats(Array.isArray(data) ? data : []); } catch (err) { console.error(err); }
  }, []);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await teacherApi.getSubjects();
        setSubjects(data);
        if (data.length > 0) {
          const firstSubjectId = data[0]._id;
          setSelectedSubject(firstSubjectId);
          await Promise.all([fetchAnalytics(firstSubjectId), fetchStudents(firstSubjectId), fetchAtRisk(firstSubjectId), fetchLectureStats(firstSubjectId)]);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchSubjects();
  }, [fetchAnalytics, fetchStudents, fetchAtRisk, fetchLectureStats]);

  const handleSubjectChange = async (subjectId) => {
    setSelectedSubject(subjectId);
    await Promise.all([fetchAnalytics(subjectId), fetchStudents(subjectId), fetchAtRisk(subjectId), fetchLectureStats(subjectId)]);
  };

  const toggleAttendance = (id) => {
    setAttendanceData(prev => prev.map(item => item.id === id ? { ...item, status: item.status === "Present" ? "Absent" : "Present" } : item));
  };

  const submitAttendance = async () => {
    try {
      await teacherApi.markAttendance({ subjectId: selectedSubject, date: markingDate, students: attendanceData });
      alert("Attendance submitted successfully!");
      await Promise.all([fetchAnalytics(selectedSubject), fetchAtRisk(selectedSubject), fetchLectureStats(selectedSubject)]);
    } catch (err) { console.error(err); alert("Failed to submit attendance."); }
  };

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-[60vh] space-y-4">
      <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-sm text-slate-400">Loading faculty dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">Faculty Dashboard</h2>
          <p className="text-slate-500 text-sm max-w-xl">Mark attendance, track student performance, and monitor at-risk students.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <select className="input-field pl-10 appearance-none cursor-pointer" value={selectedSubject} onChange={(e) => handleSubjectChange(e.target.value)}>
            {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <ChevronRight size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 rotate-90 pointer-events-none" />
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Class Average", value: `${analytics?.classAverage || 0}%`, icon: TrendingUp, color: "text-primary", bg: "bg-primary/5" },
          { label: "Below 75%", value: analytics?.atRiskCount || 0, icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
          { label: "Lectures Taken", value: lectureStats.length, icon: Calendar, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Students Enrolled", value: students.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
        ].map((stat, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                <stat.icon size={18} className={stat.color} />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">{stat.label}</p>
                <h4 className="text-xl font-bold text-slate-800 tabular-nums">{stat.value}</h4>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Attendance Marking Table */}
        <div className="xl:col-span-8">
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/5 rounded-lg text-primary">
                  <ClipboardCheck size={20} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800">Mark Attendance</h3>
                  <p className="text-xs text-slate-500">Select date and mark student attendance</p>
                </div>
              </div>
              <input type="date" className="input-field w-auto py-2.5 text-sm" value={markingDate} onChange={(e) => setMarkingDate(e.target.value)} />
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {students.map((student) => (
                    <tr key={student._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center font-semibold text-primary text-sm">
                            {student.name[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800 text-sm">{student.name}</p>
                            <p className="text-[11px] text-slate-400">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded font-medium">
                          {student._id.slice(-6).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-center">
                          <button onClick={() => toggleAttendance(student._id)}
                            className={`w-28 py-2 rounded-lg text-xs font-semibold transition-all ${
                              attendanceData.find(a => a.id === student._id)?.status === "Present"
                              ? 'bg-emerald-500 text-white shadow-sm' : 'bg-red-500 text-white shadow-sm'
                            }`}>
                            {attendanceData.find(a => a.id === student._id)?.status}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div className="flex gap-2">
                <button onClick={() => setAttendanceData(prev => prev.map(item => ({...item, status:'Present'})))}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium border border-emerald-100 hover:bg-emerald-100 transition-colors">
                  <UserCheck size={14} /> All Present
                </button>
                <button onClick={() => setAttendanceData(prev => prev.map(item => ({...item, status:'Absent'})))}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium border border-red-100 hover:bg-red-100 transition-colors">
                  <UserX size={14} /> All Absent
                </button>
                <button onClick={async () => {
                    try { const blob = await teacherApi.exportCsv({subjectId:selectedSubject}); const url=URL.createObjectURL(new Blob([blob.data])); const a=document.createElement('a'); a.href=url; a.download='attendance_report.csv'; a.click(); URL.revokeObjectURL(url); } catch(err){console.error(err);}
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium border border-slate-200 hover:bg-slate-200 transition-colors">
                  <Download size={14} /> Export CSV
                </button>
              </div>
              <button onClick={submitAttendance} className="btn-primary gap-2">
                <CheckCircle2 size={16} /> Submit Attendance
              </button>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="xl:col-span-4 space-y-6">
          {/* At Risk Students */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <AlertCircle size={16} className="text-red-500" /> Low Attendance Students
              </h3>
              <span className="text-xs text-slate-400">{atRiskStudents.length} students</span>
            </div>
            <div className="space-y-3">
              {atRiskStudents.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 size={32} className="mx-auto text-emerald-300 mb-2" />
                  <p className="text-xs text-slate-400">All students above 75%</p>
                </div>
              ) : (
                atRiskStudents.map(s => (
                  <div key={s.studentId} className="p-3 rounded-lg bg-red-50/50 border border-red-100 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{s.name}</p>
                      <p className="text-[11px] text-red-500 font-medium">Below threshold</p>
                    </div>
                    <span className="text-lg font-bold text-red-600 tabular-nums">{s.percentage}%</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lecture History */}
          <div className="card p-5">
            <h4 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Calendar size={16} className="text-primary" /> Lecture History
            </h4>
            <div className="space-y-2 max-h-[350px] overflow-y-auto no-scrollbar">
              {lectureStats.length > 0 ? (
                lectureStats.slice(0, 15).map((lecture, idx) => (
                  <div key={lecture._id || idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-white transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          {new Date(lecture.date).toLocaleDateString(undefined, { weekday:'short', day:'numeric', month:'short' })}
                        </p>
                        <p className="text-[10px] text-slate-400">{lecture.startTime} - {lecture.endTime}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold tabular-nums ${
                      (lecture.presentCount / Math.max(1, lecture.totalCount||1)*100) >= 75 ? 'text-emerald-600' : 'text-red-600'
                    }`}>{lecture.presentCount||0}/{lecture.totalCount||0}</span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <Calendar size={24} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-xs text-slate-400">No lectures recorded</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
