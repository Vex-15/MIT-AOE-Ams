import { motion } from "framer-motion";
import { Flame, Trophy, Activity, TrendingUp } from "lucide-react";

const StreakTracker = ({ streaks = {}, loading = false }) => {
  const { currentStreak = 0, maxStreak = 0, consistency = 0 } = streaks;

  if (loading) {
    return (
      <div className="card-premium p-10 animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded-xl mb-6"></div>
        <div className="h-24 bg-slate-100 rounded-2xl"></div>
      </div>
    );
  }

  const streakItems = [
    {
      label: "Current Streak",
      value: currentStreak,
      suffix: "days",
      icon: Flame,
      color: currentStreak >= 5 ? "text-amber-500" : "text-slate-400",
      bg: currentStreak >= 5 ? "bg-amber-50" : "bg-slate-50",
      border: currentStreak >= 5 ? "border-amber-100" : "border-slate-100",
    },
    {
      label: "Best Streak",
      value: maxStreak,
      suffix: "days",
      icon: Trophy,
      color: "text-primary",
      bg: "bg-primary/5",
      border: "border-primary/10",
    },
    {
      label: "Consistency",
      value: `${consistency}%`,
      suffix: "",
      icon: consistency >= 80 ? TrendingUp : Activity,
      color: consistency >= 80 ? "text-emerald-500" : consistency >= 60 ? "text-amber-500" : "text-rose-500",
      bg: consistency >= 80 ? "bg-emerald-50" : consistency >= 60 ? "bg-amber-50" : "bg-rose-50",
      border: consistency >= 80 ? "border-emerald-100" : consistency >= 60 ? "border-amber-100" : "border-rose-100",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-premium p-10"
    >
      <h3 className="text-2xl font-black flex items-center gap-4 text-slate-800 tracking-tight mb-10">
        <div className="p-3 bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-500/20">
          <Flame size={22} />
        </div>
        Attendance Streaks
      </h3>

      <div className="space-y-5">
        {streakItems.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`flex items-center justify-between p-6 rounded-[2rem] ${item.bg} border ${item.border} group hover:shadow-lg transition-all duration-300`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 bg-white rounded-xl shadow-sm ${item.color}`}>
                <item.icon size={20} />
              </div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-3xl font-black ${item.color} tracking-tighter tabular-nums`}>{item.value}</span>
              {item.suffix && <span className="text-[10px] font-bold text-slate-400 uppercase">{item.suffix}</span>}
            </div>
          </motion.div>
        ))}
      </div>

      {currentStreak >= 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 p-5 bg-amber-50 rounded-2xl border border-amber-100 text-center"
        >
          <p className="text-sm font-bold text-amber-700">
            🔥 {currentStreak >= 10 ? "Incredible" : "Great"} streak! Keep it going!
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default StreakTracker;
