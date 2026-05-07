import useAuth from "../context/useAuth";
import { 
  LogOut, 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ChevronRight,
  TrendingUp,
  ClipboardCheck,
  GraduationCap,
  BarChart3,
  FileText,
  Settings
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = {
    student: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/student/hub" },
      { name: "My Analytics", icon: TrendingUp, path: "/student/analytics" },
      { name: "My Subjects", icon: BookOpen, path: "/student/domains" },
    ],
    teacher: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/teacher" },
      { name: "Mark Attendance", icon: ClipboardCheck, path: "/teacher/control" },
      { name: "Reports", icon: FileText, path: "/teacher/reports" },
    ],
    admin: [
      { name: "Overview", icon: LayoutDashboard, path: "/admin" },
      { name: "Departments", icon: Settings, path: "/admin/security" },
      { name: "Manage Users", icon: Users, path: "/admin/users" },
    ]
  };

  const currentMenu = menuItems[user?.role] || [];

  return (
    <aside className="w-72 h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col z-[70]">
      {/* Brand Header */}
      <div className="px-6 py-6 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="bg-primary p-2.5 rounded-xl shadow-md group-hover:shadow-lg transition-shadow">
            <GraduationCap className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 tracking-tight leading-tight">MIT AOE</h1>
            <p className="text-[10px] font-semibold text-primary uppercase tracking-wider">Attendance Portal</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        <div className="px-3 mb-4">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            {user?.role === 'admin' ? 'Administration' : user?.role === 'teacher' ? 'Faculty Panel' : 'Student Portal'}
          </p>
        </div>
        {currentMenu.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={`${item.name}-${item.path}`}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-primary text-white shadow-md shadow-primary/20' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <item.icon size={18} className={isActive ? 'text-white/90' : 'text-slate-400'} />
              <span>{item.name}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Card */}
      <div className="p-4 border-t border-slate-100">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">
              {user?.name[0]}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="font-semibold text-slate-800 text-sm truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-500 capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 text-xs font-medium rounded-lg border border-slate-200 hover:border-red-200 transition-all duration-200"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
