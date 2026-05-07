import { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import { Users, BookOpen, GraduationCap, Database, Search, ChevronRight, Building2, PieChart as PieChartIcon, TrendingUp, Plus, Trash2, ClipboardList } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { adminApi } from "../services/api";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [enrollData, setEnrollData] = useState({ studentId: "", subjectId: "" });
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [riskDistribution, setRiskDistribution] = useState({ atRisk: 0, warning: 0, safe: 0 });
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptCode, setNewDeptCode] = useState("");
  const [erpLoading, setErpLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, subjectsRes] = await Promise.all([adminApi.getStats(), adminApi.getSubjects()]);
        const data = statsRes.data;
        setStats({ totalStudents: data.totalStudents, totalTeachers: data.totalTeachers, totalSubjects: data.totalSubjects, totalRecords: data.totalRecords });
        setSubjects(subjectsRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user?._id]);

  useEffect(() => {
    const fetchErpData = async () => {
      try {
        const [deptRes, overviewRes, monthlyRes] = await Promise.allSettled([adminApi.getDepartments(), adminApi.getAnalyticsOverview(), adminApi.getMonthlyTrends()]);
        if (deptRes.status === "fulfilled") setDepartments(deptRes.value.data || []);
        if (overviewRes.status === "fulfilled") setRiskDistribution(overviewRes.value.data?.riskDistribution || { atRisk:0, warning:0, safe:0 });
        if (monthlyRes.status === "fulfilled") setMonthlyTrends(monthlyRes.value.data || []);
      } catch (err) { console.error(err); }
      finally { setErpLoading(false); }
    };
    if (!loading) fetchErpData();
  }, [loading]);

  const handleCreateDepartment = async () => {
    if (!newDeptName || !newDeptCode) return;
    try { await adminApi.createDepartment({ name: newDeptName, code: newDeptCode }); setNewDeptName(""); setNewDeptCode(""); const { data } = await adminApi.getDepartments(); setDepartments(data || []); } catch (err) { alert(err.response?.data?.message || "Failed to create department"); }
  };

  const handleDeleteDepartment = async (id) => {
    try { await adminApi.deleteDepartment(id); setDepartments(prev => prev.filter(d => d._id !== id)); } catch (err) { console.error(err); }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    try { const { data } = await adminApi.searchStudents(searchQuery); setSearchResults(data); } catch (err) { console.error(err); }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!enrollData.studentId || !enrollData.subjectId) return;
    try { await adminApi.enrollStudent(enrollData); alert("Student enrolled successfully."); setEnrollData({ studentId: "", subjectId: "" }); } catch (err) { alert(err.response?.data?.message || "Enrollment failed."); }
  };

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-[60vh] space-y-4">
      <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-sm text-slate-400">Loading admin dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-16">
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-lg border border-primary/10 text-primary text-xs font-medium">
            <ClipboardList size={14} /> Administration Panel
          </div>
          <h2 className="text-2xl font-bold text-slate-800">System Overview</h2>
          <p className="text-slate-500 text-sm max-w-xl">Manage departments, track institution-wide attendance, and oversee student enrollment.</p>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Students", value: stats.totalStudents, icon: GraduationCap, color: "text-primary", bg: "bg-primary/5" },
          { label: "Faculty Members", value: stats.totalTeachers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Active Subjects", value: stats.totalSubjects, icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Attendance Records", value: stats.totalRecords, icon: Database, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((item, idx) => (
          <motion.div key={idx} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:idx*0.05}}
            className="card p-5">
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-lg ${item.bg}`}>
                <item.icon size={18} className={item.color} />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">{item.label}</p>
                <h4 className="text-xl font-bold text-slate-800 tabular-nums">{item.value.toLocaleString()}</h4>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Search & Main Content */}
        <div className="xl:col-span-8 space-y-6">
          <div className="card p-6">
            <h3 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Search size={18} className="text-primary" /> Student Search
            </h3>
            <form onSubmit={handleSearch} className="relative mb-6">
              <input type="text" className="input-field pl-10 py-3" placeholder="Search by name, email, or roll number..."
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary !py-2 !px-4 !text-xs">Search</button>
            </form>

            <AnimatePresence mode="wait">
              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchResults.map((result, i) => (
                    <motion.div key={result._id} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}}
                      className="p-4 rounded-lg bg-slate-50 border border-slate-100 hover:bg-white hover:border-primary/20 transition-all flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center font-semibold text-primary text-sm">
                          {result.name[0]}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-slate-800">{result.name}</h4>
                          <p className="text-[11px] text-slate-400">{result.branch} • Roll {result.rollNo || 'Faculty'}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Database className="mx-auto text-slate-200 mb-3" size={40} />
                  <p className="text-sm text-slate-400">Search for students to view their details</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="xl:col-span-4 space-y-6">
          {/* Enrollment */}
          <div className="card p-5 border-primary/10 bg-primary/[0.02]">
            <h4 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <GraduationCap size={16} className="text-primary" /> Enroll Student
            </h4>
            <form onSubmit={handleEnroll} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1.5">Student ID</label>
                <input type="text" placeholder="Enter student ID" className="input-field py-2.5 text-sm"
                  value={enrollData.studentId} onChange={(e) => setEnrollData({...enrollData, studentId: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1.5">Subject</label>
                <select className="input-field py-2.5 text-sm appearance-none cursor-pointer"
                  value={enrollData.subjectId} onChange={(e) => setEnrollData({...enrollData, subjectId: e.target.value})}>
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.facultyId?.name || 'Unassigned'})</option>)}
                </select>
              </div>
              <button type="submit" className="btn-primary w-full !py-2.5 text-sm">Enroll Student</button>
            </form>
          </div>

          {/* Departments */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Building2 size={16} className="text-primary" /> Departments
              </h4>
              <span className="text-xs text-slate-400">{departments.length} active</span>
            </div>
            <div className="space-y-2 mb-4 max-h-[250px] overflow-y-auto no-scrollbar">
              {departments.map((dept) => (
                <div key={dept._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 group hover:bg-white transition-colors">
                  <div>
                    <p className="font-medium text-sm text-slate-800">{dept.name}</p>
                    <p className="text-[11px] text-slate-400">{dept.code}</p>
                  </div>
                  <button onClick={() => handleDeleteDepartment(dept._id)}
                    className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all text-slate-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {departments.length === 0 && <div className="py-6 text-center"><p className="text-xs text-slate-400">No departments yet</p></div>}
            </div>
            <div className="flex gap-2">
              <input type="text" placeholder="Name" className="input-field py-2 text-sm flex-1" value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} />
              <input type="text" placeholder="Code" className="input-field py-2 text-sm w-20 uppercase" value={newDeptCode} onChange={(e) => setNewDeptCode(e.target.value)} />
              <button onClick={handleCreateDepartment} className="p-2.5 bg-primary text-white rounded-lg hover:shadow-md transition-all">
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Risk Distribution */}
          {!erpLoading && (riskDistribution.atRisk > 0 || riskDistribution.warning > 0 || riskDistribution.safe > 0) && (
            <div className="card p-5">
              <h4 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <PieChartIcon size={16} className="text-primary" /> Risk Distribution
              </h4>
              <div className="h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[
                      { name:'Safe', value:riskDistribution.safe }, { name:'Warning', value:riskDistribution.warning }, { name:'At Risk', value:riskDistribution.atRisk },
                    ]} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                      <Cell fill="#10b981" /><Cell fill="#f59e0b" /><Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip contentStyle={{borderRadius:'12px',border:'1px solid #e2e8f0',padding:'12px',fontSize:'13px'}} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {[{label:'Safe',color:'bg-emerald-500',v:riskDistribution.safe},{label:'Warning',color:'bg-amber-500',v:riskDistribution.warning},{label:'At Risk',color:'bg-red-500',v:riskDistribution.atRisk}].map((item,i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    <span className="text-[11px] text-slate-500">{item.label} ({item.v})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Trends */}
      {monthlyTrends.length > 0 && (
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" /> Monthly Attendance Trends
          </h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#64748b',fontSize:11}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill:'#94a3b8',fontSize:11}} domain={[0,100]} />
                <Tooltip cursor={{fill:'#f8fafc'}} contentStyle={{borderRadius:'12px',border:'1px solid #e2e8f0',padding:'12px',fontSize:'13px'}} />
                <Bar dataKey="percentage" radius={[6,6,2,2]} barSize={36}>
                  {monthlyTrends.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.percentage < 75 ? '#ef4444' : '#0A2A66'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
