import { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import SubjectCard from "../components/SubjectCard";
import AttendanceHeatmap from "../components/AttendanceHeatmap";
import StreakTracker from "../components/StreakTracker";
import GoalSetter from "../components/GoalSetter";
import Leaderboard from "../components/Leaderboard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Calculator, X, BarChart2, CheckCircle2, AlertCircle, TrendingUp, BookOpen, Activity, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { studentApi } from "../services/api";

const SECTION_CONFIG = {
  hub: {
    title: "Dashboard",
    subtitle: "Your attendance overview and academic insights at a glance.",
  },
  analytics: {
    title: "My Analytics",
    subtitle: "Detailed attendance performance across all your subjects.",
  },
  domains: {
    title: "My Subjects",
    subtitle: "Subject enrollment details and attendance records.",
  },
};

const StudentDashboard = ({ section = "hub" }) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simSubject, setSimSubject] = useState(null);
  const [simValue, setSimValue] = useState(0);
  const [history, setHistory] = useState([]);
  const [simulatedPercent, setSimulatedPercent] = useState(0);
  const [heatmapData, setHeatmapData] = useState([]);
  const [streaks, setStreaks] = useState({});
  const [goals, setGoals] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState({});
  const [erpLoading, setErpLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [dashboardRes, historyRes] = await Promise.all([
          studentApi.getDashboard(),
          studentApi.getHistory(),
        ]);
        setAnalytics(dashboardRes.data?.subjectStats || []);
        setHistory(historyRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAnalytics();
  }, [user?._id]);

  useEffect(() => {
    const fetchErpData = async () => {
      try {
        const [heatmapRes, streaksRes, goalsRes, leaderboardRes] = await Promise.allSettled([
          studentApi.getHeatmap(), studentApi.getStreaks(), studentApi.getGoals(), studentApi.getLeaderboard(),
        ]);
        if (heatmapRes.status === "fulfilled") setHeatmapData(heatmapRes.value.data || []);
        if (streaksRes.status === "fulfilled") setStreaks(streaksRes.value.data || {});
        if (goalsRes.status === "fulfilled") setGoals(goalsRes.value.data || []);
        if (leaderboardRes.status === "fulfilled") setLeaderboardData(leaderboardRes.value.data || {});
      } catch (err) { console.error(err); }
      finally { setErpLoading(false); }
    };
    if (!loading) fetchErpData();
  }, [loading]);

  const handleSetGoal = async (payload) => {
    await studentApi.setGoal(payload);
    const { data } = await studentApi.getGoals();
    setGoals(data || []);
  };

  const totalAttended = analytics.reduce((acc, curr) => acc + curr.attended, 0);
  const totalClasses = analytics.reduce((acc, curr) => acc + curr.total, 0);
  const aggregatePercent = totalClasses === 0 ? 0 : ((totalAttended / totalClasses) * 100).toFixed(1);
  const activeSection = SECTION_CONFIG[section] ? section : "hub";
  const sectionMeta = SECTION_CONFIG[activeSection];
  const showHub = activeSection === "hub";
  const showAnalytics = activeSection === "analytics";
  const showDomains = activeSection === "domains";

  const handleSimulate = (subject) => {
    setSimSubject(subject);
    setSimValue(0);
    setSimulatedPercent(subject.percentage || 0);
  };

  const getSimulatedPercent = () => {
    if (!simSubject) return 0;
    return Number(simulatedPercent || 0).toFixed(1);
  };

  useEffect(() => {
    const runSimulation = async () => {
      if (!simSubject) return;
      try {
        const matched = analytics.find((item) => item.subject === simSubject.subject);
        if (!matched?.subjectId) return;
        const { data } = await studentApi.simulate({
          subjectId: matched.subjectId, futureClasses: Number(simValue), expectedPresenceRate: 1,
        });
        setSimulatedPercent(data?.simulation?.predictedPercentage ?? simSubject.percentage ?? 0);
      } catch (err) { console.error(err); }
    };
    runSimulation();
  }, [simSubject, simValue, user?._id, analytics]);

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-[60vh] space-y-4">
      <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-sm text-slate-400">Loading dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">{sectionMeta.title}</h2>
          <p className="text-slate-500 text-sm max-w-xl">{sectionMeta.subtitle}</p>
        </div>
        <div className="card p-4 flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-500 mb-0.5">Overall Attendance</p>
            <p className="text-2xl font-bold text-primary">{aggregatePercent}%</p>
          </div>
          <div className="h-10 w-px bg-slate-100" />
          <div className="p-3 bg-primary/5 rounded-lg text-primary">
            <TrendingUp size={22} />
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      {(showHub || showAnalytics) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Overall", value: `${aggregatePercent}%`, icon: TrendingUp, color: "text-primary", bgColor: "bg-primary/5" },
            { label: "Subjects", value: `${analytics.length}`, icon: BookOpen, color: "text-blue-600", bgColor: "bg-blue-50" },
            { label: "At Risk", value: analytics.filter(a => a.percentage < 75).length, icon: AlertCircle, color: "text-red-600", bgColor: "bg-red-50" },
            { label: "Classes Attended", value: totalAttended, icon: CheckCircle2, color: "text-emerald-600", bgColor: "bg-emerald-50" },
          ].map((stat, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center gap-4">
                <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                  <stat.icon size={18} className={stat.color} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">{stat.label}</p>
                  <h4 className="text-xl font-bold text-slate-800">{stat.value}</h4>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          {/* Bar Chart */}
          {(showHub || showAnalytics) && (
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                <BarChart2 size={18} className="text-primary" />
                Subject-wise Attendance
              </h3>
              <div className="flex gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-primary rounded-full" />Above 75%</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-500 rounded-full" />Below 75%</span>
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{fill:'#64748b',fontSize:11}} interval={0} height={50} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill:'#94a3b8',fontSize:11}} domain={[0,100]} />
                  <Tooltip cursor={{fill:'#f8fafc'}} contentStyle={{borderRadius:'12px',border:'1px solid #e2e8f0',padding:'12px',fontSize:'13px'}} />
                  <Bar dataKey="percentage" radius={[6,6,2,2]} barSize={40}>
                    {analytics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.percentage < 75 ? '#ef4444' : '#0A2A66'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          )}

          {/* Subject Table (Domains view) */}
          {showDomains && (
            <div className="card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                  <BookOpen size={18} className="text-primary" /> Subject List
                </h3>
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg">{analytics.length} Subjects</span>
              </div>
              {analytics.length > 0 ? (
                <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full min-w-[600px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Subject</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Code</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Attended / Total</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Percentage</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.map((item, idx) => (
                        <tr key={`${item.subject}-${item.subjectId||idx}`} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-800 text-sm">{item.subject}</td>
                          <td className="px-4 py-3"><span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600 font-medium">{item.code || "N/A"}</span></td>
                          <td className="px-4 py-3 text-sm text-slate-700 tabular-nums">{item.attended} / {item.total}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-primary tabular-nums">{Number(item.percentage||0).toFixed(1)}%</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                              item.status==="Safe" ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : item.status==="Warning" ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-red-50 text-red-700 border-red-100"
                            }`}>{item.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center rounded-lg border-2 border-dashed border-slate-100 bg-slate-50/40">
                  <p className="text-sm text-slate-400">No subjects found</p>
                </div>
              )}
            </div>
          )}

          {/* Subject Cards */}
          {(showHub || showAnalytics || showDomains) && (
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-slate-800">Subject Overview</h3>
            {analytics.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analytics.map((data, idx) => (
                  <motion.div key={idx} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:idx*0.05}}>
                    <SubjectCard data={data} onSimulate={handleSimulate} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="card p-12 text-center space-y-4">
                <BookOpen size={40} className="mx-auto text-slate-300" />
                <div>
                  <h4 className="text-lg font-semibold text-slate-700 mb-1">No Subjects Yet</h4>
                  <p className="text-slate-500 text-sm">Your subjects will appear here once enrolled.</p>
                </div>
              </div>
            )}
          </div>
          )}

          {(showHub || showAnalytics) && <AttendanceHeatmap data={heatmapData} loading={erpLoading} />}
          {(showAnalytics || showDomains) && <Leaderboard data={leaderboardData} loading={erpLoading} />}
        </div>

        {/* Right Sidebar */}
        <div className="xl:col-span-4 space-y-6">
          {(showHub || showAnalytics) && <StreakTracker streaks={streaks} loading={erpLoading} />}
          {showAnalytics && <GoalSetter goals={goals} subjects={analytics} onSetGoal={handleSetGoal} loading={erpLoading} />}

          {/* Quick Stats */}
          {(showHub || showAnalytics) && (
          <div className="card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Calculator size={16} className="text-primary" /> Quick Summary
            </h3>
            {[
              { label: "Subjects Below 75%", value: analytics.filter(a=>a.percentage<75).length, color: "text-red-600" },
              { label: "Total Lectures", value: totalClasses, color: "text-slate-800" },
              { label: "Improving Subjects", value: `${analytics.filter(a=>a.trend==="Improving").length}`, color: "text-emerald-600" },
              { label: "History Records", value: history.length, color: "text-blue-600" },
            ].map((stat, i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-xs text-slate-600">{stat.label}</span>
                <span className={`text-sm font-semibold ${stat.color} tabular-nums`}>{stat.value}</span>
              </div>
            ))}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
              <p className="text-xs text-primary font-medium">Maintain above 75% attendance to remain in good academic standing.</p>
            </div>
          </div>
          )}

          {/* Simulator */}
          {(showHub || showAnalytics) && (
          <AnimatePresence>
            {simSubject && (
              <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:20}} className="card p-5 border-2 border-primary/10 sticky top-16">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <Calculator size={16} className="text-primary" /> Attendance Simulator
                  </h3>
                  <button onClick={() => setSimSubject(null)} className="p-1.5 hover:bg-slate-50 rounded-lg"><X size={16} className="text-slate-400" /></button>
                </div>
                <p className="text-sm font-medium text-slate-700 mb-4">{simSubject.subject}</p>
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <label className="text-xs text-slate-500">Future classes to attend</label>
                    <span className="text-sm font-semibold text-primary">+{simValue}</span>
                  </div>
                  <input type="range" min="0" max="25" step="1" className="w-full accent-primary" value={simValue} onChange={(e) => setSimValue(e.target.value)} />
                </div>
                <div className="bg-slate-50 p-4 rounded-lg text-center">
                  <p className="text-xs text-slate-500 mb-1">Projected Attendance</p>
                  <h4 className="text-3xl font-bold text-primary mb-3">{getSimulatedPercent()}%</h4>
                  {getSimulatedPercent() >= 75 ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-100">
                      <CheckCircle2 size={14} /> Above threshold
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-xs font-medium border border-red-100">
                      <AlertCircle size={14} /> Below threshold
                    </span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          )}

          {/* Recent History */}
          {(showHub || showDomains) && (
          <div className="card p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Activity size={16} className="text-primary" /> Recent Activity
              </h3>
              <span className="text-xs text-slate-400">Last {Math.min(history.length, 10)} records</span>
            </div>
            <div className="space-y-2">
              {history.length > 0 ? history.slice(0, 10).map((log) => (
                <div key={log._id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg hover:bg-white hover:border-slate-200 border border-transparent transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold ${
                      log.status === "Present" ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {log.status === "Present" ? "P" : "A"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{log.subject}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(log.date).toLocaleDateString(undefined, { weekday:'short', day:'numeric', month:'short' })}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    log.status === "Present" ? 'text-emerald-600' : 'text-red-600'
                  }`}>{log.status}</span>
                </div>
              )) : (
                <div className="py-8 text-center">
                  <Activity size={24} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-xs text-slate-400">No records yet</p>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
