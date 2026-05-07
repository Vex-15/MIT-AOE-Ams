import useAuth from "../context/useAuth";
import { LogOut, UserCircle2, GraduationCap, Bell } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();

  const pageTitle = {
    admin: "Admin Dashboard",
    teacher: "Faculty Dashboard", 
    student: "Student Dashboard"
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex justify-between items-center sticky top-0 z-[80]">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-lg border border-primary/10">
          <GraduationCap size={16} className="text-primary" />
          <span className="text-xs font-semibold text-primary hidden sm:inline">MIT AOE AMS</span>
        </div>
        <div className="h-5 w-px bg-slate-200 hidden md:block" />
        <h1 className="text-sm md:text-base font-semibold text-slate-700 hidden md:block">
          {pageTitle[user?.role] || 'Dashboard'}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-slate-800 leading-none">{user?.name}</p>
            <p className="text-[11px] text-slate-500 capitalize mt-0.5">{user?.role}</p>
          </div>
          {user?.profileImage ? (
            <img src={user.profileImage} alt="Profile" className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-semibold text-primary text-sm">
              {user?.name[0]}
            </div>
          )}
        </div>

        <Link
          to="/profile"
          className="p-2 hover:bg-primary/5 text-slate-400 hover:text-primary rounded-lg transition-colors"
          title="Profile"
        >
          <UserCircle2 size={18} />
        </Link>

        <button 
          onClick={logout}
          className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
