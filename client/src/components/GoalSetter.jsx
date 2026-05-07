import { useState } from "react";
import { motion } from "framer-motion";
import { Target, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";

const GoalSetter = ({ goals = [], subjects = [], onSetGoal, loading = false }) => {
  const [targetPct, setTargetPct] = useState(85);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSetGoal({
        subjectId: selectedSubject || null,
        targetPercentage: Number(targetPct),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card-premium p-10 animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded-xl mb-6"></div>
        <div className="h-32 bg-slate-100 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-premium p-10 border-2 border-primary/10"
    >
      <h3 className="text-2xl font-black flex items-center gap-4 text-slate-800 tracking-tight mb-10">
        <div className="p-3 bg-primary rounded-2xl text-white shadow-lg shadow-primary/20">
          <Target size={22} />
        </div>
        Attendance Goal
      </h3>

      {/* Set Goal */}
      <div className="space-y-6 mb-10">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject (leave empty for overall)</label>
          <select
            className="input-nexus bg-white appearance-none cursor-pointer !py-4"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Overall Attendance</option>
            {subjects.map((s) => (
              <option key={s.subjectId || s._id} value={s.subjectId || s._id}>
                {s.subject || s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Percentage</label>
            <span className="text-3xl font-black text-primary tracking-tighter">{targetPct}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="100"
            step="1"
            value={targetPct}
            onChange={(e) => setTargetPct(Number(e.target.value))}
            className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-primary border border-slate-200"
          />
          <div className="flex justify-between text-[9px] font-bold text-slate-300">
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-nexus w-full !py-5 flex items-center justify-center gap-3 group"
        >
          {saving ? "Saving..." : "Set Goal"}
          <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Active Goals */}
      {goals.length > 0 && (
        <div className="space-y-4 pt-8 border-t border-slate-100">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Active Goals</p>
          {goals.map((goal, idx) => (
            <motion.div
              key={goal._id || idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-5 rounded-2xl border flex justify-between items-center ${
                goal.onTrack
                  ? "bg-emerald-50 border-emerald-100"
                  : "bg-rose-50 border-rose-100"
              }`}
            >
              <div className="flex items-center gap-3">
                {goal.onTrack ? (
                  <CheckCircle2 size={18} className="text-emerald-500" />
                ) : (
                  <AlertCircle size={18} className="text-rose-500" />
                )}
                <div>
                  <p className="font-bold text-sm text-slate-800">{goal.subjectName}</p>
                  <p className="text-[10px] font-bold text-slate-500">{goal.message}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xl font-black tabular-nums ${goal.onTrack ? "text-emerald-600" : "text-rose-600"}`}>
                  {goal.currentPercentage}%
                </p>
                <p className="text-[9px] font-bold text-slate-400">/ {goal.target}%</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default GoalSetter;
