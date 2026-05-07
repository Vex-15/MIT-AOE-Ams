import { motion } from "framer-motion";
import { Trophy, Crown, Star, TrendingUp } from "lucide-react";

const getRankStyle = (rank) => {
  if (rank === 1) return { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-600", icon: Crown };
  if (rank === 2) return { bg: "bg-slate-50", border: "border-slate-200", text: "text-slate-500", icon: Star };
  if (rank === 3) return { bg: "bg-amber-50/50", border: "border-amber-100", text: "text-amber-500", icon: Star };
  return { bg: "bg-white", border: "border-slate-100", text: "text-slate-400", icon: null };
};

const Leaderboard = ({ data = {}, loading = false }) => {
  const { leaderboard = [], myRank = null, totalStudents = 0 } = data;

  if (loading) {
    return (
      <div className="card-premium p-10 animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded-xl mb-8"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-premium p-10 lg:p-12"
    >
      <div className="flex justify-between items-center mb-10">
        <h3 className="text-2xl font-black flex items-center gap-4 text-slate-800 tracking-tight">
          <div className="p-3 bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-500/20">
            <Trophy size={22} />
          </div>
          Leaderboard
        </h3>
        <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{totalStudents} Students</span>
        </div>
      </div>

      {/* My Rank Highlight */}
      {myRank && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 p-6 bg-primary/5 rounded-2xl border-2 border-primary/20 flex justify-between items-center"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-widest">Your Rank</p>
              <p className="text-lg font-black text-slate-800">{myRank.medal} #{myRank.rank} of {totalStudents}</p>
            </div>
          </div>
          <span className="text-3xl font-black text-primary tabular-nums">{myRank.percentage}%</span>
        </motion.div>
      )}

      {/* Rankings */}
      <div className="space-y-3">
        {leaderboard.map((entry, idx) => {
          const style = getRankStyle(entry.rank);
          return (
            <motion.div
              key={entry.studentId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className={`flex items-center justify-between p-5 rounded-2xl border ${style.bg} ${style.border} ${
                entry.isCurrentUser ? "ring-2 ring-primary/30 shadow-lg shadow-primary/5" : ""
              } group hover:shadow-md transition-all duration-300`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${style.text} ${entry.rank <= 3 ? style.bg : "bg-slate-50"}`}>
                  {entry.medal}
                </div>
                <div>
                  <p className={`font-black text-sm tracking-tight ${entry.isCurrentUser ? "text-primary" : "text-slate-800"}`}>
                    {entry.name}
                    {entry.isCurrentUser && <span className="text-[9px] text-primary ml-2 uppercase tracking-widest">(You)</span>}
                  </p>
                  <p className="text-[9px] font-bold text-slate-400">
                    {entry.attended}/{entry.total} lectures
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xl font-black tabular-nums ${
                  entry.percentage >= 85 ? "text-emerald-600" :
                  entry.percentage >= 75 ? "text-amber-600" :
                  "text-rose-600"
                }`}>
                  {entry.percentage}%
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {leaderboard.length === 0 && (
        <div className="py-16 text-center">
          <Trophy size={48} className="mx-auto text-slate-200 mb-4" />
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No ranking data available</p>
        </div>
      )}
    </motion.div>
  );
};

export default Leaderboard;
