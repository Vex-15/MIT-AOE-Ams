import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { GraduationCap, BarChart2, ShieldCheck, Clock, ArrowRight, CheckCircle2, Users, BookOpen, ClipboardCheck } from "lucide-react";
import { useRef } from "react";

const Landing = () => {
  const navigate = useNavigate();
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: targetRef, offset: ["start start", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -60]);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Hero */}
      <section ref={targetRef} className="relative min-h-screen flex items-center justify-center pt-16 pb-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-0 w-[60%] h-[60%] bg-primary/5 rounded-full blur-[140px]" />
          <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
        </div>

        <motion.div style={{ opacity, scale, y }} className="max-w-5xl mx-auto px-6 text-center space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-primary/5 border border-primary/10 text-primary">
            <GraduationCap size={16} />
            <span className="text-xs font-semibold">MIT Academy of Engineering, Pune</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold text-slate-800 leading-tight tracking-tight">
            Smart Attendance{" "}
            <span className="text-primary">Management</span>{" "}
            System
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-slate-500 leading-relaxed">
            A modern, analytics-driven attendance tracking platform for MIT AOE. 
            Real-time insights, automated reporting, and seamless academic management.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button onClick={() => navigate("/login")}
              className="btn-primary !px-8 !py-4 !text-base !rounded-xl shadow-lg shadow-primary/20 group">
              <span className="flex items-center gap-2">
                Sign In to Portal
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
              </span>
            </button>
            <button onClick={() => navigate("/register")}
              className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 font-medium text-base rounded-xl border border-slate-200 transition-all hover:shadow-md">
              Create Account
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Everything You Need</h2>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">Comprehensive tools for students, faculty, and administration.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ClipboardCheck, title: "Attendance Tracking", desc: "Mark and manage attendance with one-click operations" },
              { icon: BarChart2, title: "Analytics Dashboard", desc: "Subject-wise trends, heatmaps, and performance insights" },
              { icon: ShieldCheck, title: "Automated Alerts", desc: "Low attendance warnings and academic risk detection" },
              { icon: Clock, title: "Real-time Reports", desc: "Instant attendance reports with CSV export support" },
            ].map((feature, idx) => (
              <motion.div key={idx} whileHover={{ y: -4 }}
                className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="p-3 bg-primary/5 rounded-lg w-fit mb-4 text-primary">
                  <feature.icon size={22} />
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { value: "75%", label: "Minimum Attendance", sub: "Required threshold" },
              { value: "288+", label: "Active Students", sub: "Across all branches" },
              { value: "15", label: "Faculty Members", sub: "Department-wide" }
            ].map((stat, i) => (
              <div key={i} className="text-center p-8 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-4xl font-bold text-primary mb-2">{stat.value}</h4>
                <p className="text-sm font-medium text-slate-700 mb-1">{stat.label}</p>
                <p className="text-xs text-slate-400">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto bg-primary rounded-2xl p-12 md:p-16 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-primary-light/80 text-lg mb-8 max-w-lg mx-auto">Access your attendance records, analytics, and academic insights.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => navigate("/login")} className="px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:shadow-lg transition-all">
              Sign In
            </button>
            <button onClick={() => navigate("/register")} className="px-8 py-4 bg-white/10 text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all">
              Register
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <GraduationCap size={20} className="text-primary" />
            <span className="font-semibold text-slate-700 text-sm">MIT AOE Attendance Management System</span>
          </div>
          <p className="text-xs text-slate-400">&copy; 2026 MIT Academy of Engineering. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
