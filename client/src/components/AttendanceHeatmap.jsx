import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const getIntensityColor = (percentage) => {
  if (percentage === null || percentage === undefined) return "bg-slate-100";
  if (percentage >= 90) return "bg-emerald-500";
  if (percentage >= 75) return "bg-emerald-400";
  if (percentage >= 50) return "bg-amber-400";
  if (percentage > 0) return "bg-rose-400";
  return "bg-rose-500";
};

const AttendanceHeatmap = ({ data = [], loading = false }) => {
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [tooltip, setTooltip] = useState(null);

  const heatmapMap = useMemo(() => {
    const map = {};
    data.forEach((entry) => {
      map[entry.date] = entry;
    });
    return map;
  }, [data]);

  const weeks = useMemo(() => {
    const result = [];
    const start = new Date(viewYear, 0, 1);
    // Move to first Monday
    const dayOfWeek = start.getDay();
    const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    start.setDate(start.getDate() + offset);

    const end = new Date(viewYear, 11, 31);

    let currentWeek = [];
    let current = new Date(start);

    while (current <= end || currentWeek.length > 0) {
      const dateStr = current.toISOString().split("T")[0];
      const dayIdx = (current.getDay() + 6) % 7; // Monday = 0

      if (current.getFullYear() === viewYear) {
        currentWeek[dayIdx] = {
          date: dateStr,
          dayIdx,
          month: current.getMonth(),
          data: heatmapMap[dateStr] || null,
        };
      }

      if (dayIdx === 6 || current > end) {
        if (currentWeek.length > 0) {
          result.push([...currentWeek]);
          currentWeek = [];
        }
      }

      current.setDate(current.getDate() + 1);
      if (current.getFullYear() > viewYear && currentWeek.length === 0) break;
    }

    return result;
  }, [viewYear, heatmapMap]);

  // Compute month labels
  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    weeks.forEach((week, weekIdx) => {
      const firstCell = week.find((c) => c);
      if (firstCell && firstCell.month !== lastMonth) {
        labels.push({ month: MONTHS[firstCell.month], weekIdx });
        lastMonth = firstCell.month;
      }
    });
    return labels;
  }, [weeks]);

  if (loading) {
    return (
      <div className="card-premium p-10 animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded-xl mb-8"></div>
        <div className="h-40 bg-slate-100 rounded-2xl"></div>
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
          <div className="p-3 bg-slate-900 rounded-2xl text-white">
            <Calendar size={22} />
          </div>
          Attendance Heatmap
        </h3>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setViewYear((y) => y - 1)}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200"
          >
            <ChevronLeft size={18} className="text-slate-400" />
          </button>
          <span className="text-lg font-black text-slate-700 tabular-nums min-w-[4ch] text-center">{viewYear}</span>
          <button
            onClick={() => setViewYear((y) => y + 1)}
            disabled={viewYear >= new Date().getFullYear()}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200 disabled:opacity-30"
          >
            <ChevronRight size={18} className="text-slate-400" />
          </button>
        </div>
      </div>

      {/* Month labels */}
      <div className="overflow-x-auto pb-4 no-scrollbar">
        <div className="inline-block min-w-full">
          <div className="flex gap-0.5 mb-1 pl-10">
            {monthLabels.map((label, i) => (
              <div
                key={i}
                className="text-[9px] font-black text-slate-400 uppercase tracking-wider"
                style={{ marginLeft: i === 0 ? 0 : `${(label.weekIdx - (monthLabels[i - 1]?.weekIdx || 0) - 1) * 14}px` }}
              >
                {label.month}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="flex gap-0">
            {/* Day labels */}
            <div className="flex flex-col gap-0.5 mr-1.5 pt-0.5">
              {DAYS.map((day, idx) => (
                <div
                  key={idx}
                  className="h-[12px] flex items-center text-[8px] font-bold text-slate-300 uppercase"
                  style={{ visibility: idx % 2 === 0 ? "visible" : "hidden" }}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Cells */}
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-0.5">
                {Array.from({ length: 7 }).map((_, dayIdx) => {
                  const cell = week[dayIdx];
                  if (!cell) {
                    return <div key={dayIdx} className="w-[12px] h-[12px]" />;
                  }

                  const hasData = cell.data !== null;
                  const color = hasData
                    ? getIntensityColor(cell.data.percentage)
                    : "bg-slate-100";

                  return (
                    <div
                      key={dayIdx}
                      className={`w-[12px] h-[12px] rounded-[3px] ${color} cursor-default transition-all duration-200 hover:scale-150 hover:z-10 relative border border-white/50`}
                      onMouseEnter={() =>
                        hasData &&
                        setTooltip({
                          date: cell.date,
                          present: cell.data.present,
                          absent: cell.data.absent,
                          total: cell.data.total,
                          percentage: cell.data.percentage,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 inline-flex items-center gap-4 px-5 py-3 bg-slate-900 text-white rounded-2xl text-xs font-bold"
        >
          <span className="opacity-60">{tooltip.date}</span>
          <span className="text-emerald-400">{tooltip.present}P</span>
          <span className="text-rose-400">{tooltip.absent}A</span>
          <span className="font-black">{tooltip.percentage}%</span>
        </motion.div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-6 mt-6 pt-6 border-t border-slate-100">
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Less</span>
        {["bg-slate-100", "bg-rose-500", "bg-rose-400", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"].map(
          (color, i) => (
            <div key={i} className={`w-3 h-3 rounded-[3px] ${color}`} />
          )
        )}
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">More</span>
      </div>
    </motion.div>
  );
};

export default AttendanceHeatmap;
