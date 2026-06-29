import React from "react";
import { Task } from "../types";
import { Calendar, Clock, DollarSign, Plus } from "lucide-react";

interface WeeklyCalendarProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onAddTaskOnDate: (date: Date) => void;
  currentDate: Date;
  onNavigateWeek: (direction: "prev" | "next" | "today") => void;
}

export default function WeeklyCalendar({
  tasks,
  onSelectTask,
  onAddTaskOnDate,
  currentDate,
  onNavigateWeek
}: WeeklyCalendarProps) {
  // Get Monday of the current week
  const getMonday = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  const startOfWeek = getMonday(currentDate);

  // Generate 7 days of the week (Monday to Sunday)
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(startOfWeek);
    day.setDate(startOfWeek.getDate() + i);
    return day;
  });

  // Format date range for the header
  const formatDateRange = () => {
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const startMonth = startOfWeek.toLocaleDateString("en-US", { month: "short" });
    const startDay = startOfWeek.getDate();
    const endMonth = endOfWeek.toLocaleDateString("en-US", { month: "short" });
    const endDay = endOfWeek.getDate();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
  };

  // Check if a task falls on a specific day
  const getTasksForDay = (day: Date) => {
    return tasks.filter((task) => {
      if (!task.deadline) return false;
      const taskDate = new Date(task.deadline);
      return (
        taskDate.getFullYear() === day.getFullYear() &&
        taskDate.getMonth() === day.getMonth() &&
        taskDate.getDate() === day.getDate()
      );
    });
  };

  // Hourly rate for earnings display (to match the screenshot's financial stats!)
  const HOURLY_RATE = 30; // $30/hr

  // Calculate day total stats (hours and simulated earnings)
  const getDayStats = (dayTasks: Task[]) => {
    const totalMins = dayTasks.reduce((acc, t) => acc + (t.calibrated_effort || 30), 0);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const earnings = (totalMins / 60) * HOURLY_RATE;

    let timeStr = "";
    if (hours > 0) {
      timeStr += `${hours}h `;
    }
    if (mins > 0 || hours === 0) {
      timeStr += `${mins}m`;
    }

    return {
      timeStr,
      earnings: earnings > 0 ? `$${earnings.toFixed(2)}` : null,
      totalMins
    };
  };

  // Get task color block classes to match screenshot perfectly
  const getTaskBlockStyles = (category: string, isCompleted: boolean) => {
    const base = "p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between h-28 relative shadow-sm";
    
    if (isCompleted) {
      return `${base} bg-[#f5f6f8] border-stone-200/80 text-stone-400 opacity-60 line-through`;
    }

    switch (category.toLowerCase()) {
      case "coding":
        // Solid green/teal
        return `${base} bg-[#51a179] hover:bg-[#46916c] border-[#46916c]/30 text-white`;
      case "writing":
        // Lavender purple
        return `${base} bg-[#78629f] hover:bg-[#6c5691] border-[#6c5691]/30 text-white`;
      case "calls":
        // Rose/pink
        return `${base} bg-[#a0525d] hover:bg-[#914651] border-[#914651]/30 text-white`;
      case "financial":
        // Amber/ochre
        return `${base} bg-[#c88452] hover:bg-[#b87543] border-[#b87543]/30 text-white`;
      case "social":
        // Light blue/indigo
        return `${base} bg-[#4f6ea3] hover:bg-[#425e91] border-[#425e91]/30 text-white`;
      case "admin":
      default:
        // Teal/medium green
        return `${base} bg-[#3c9b74] hover:bg-[#328763] border-[#328763]/30 text-white`;
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-[#f4f5f8] rounded-2xl border border-[#e6dfd5] shadow-sm overflow-hidden" id="weekly-calendar-card">
      {/* Top Controller Row */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#e6dfd5] bg-white px-5 py-3.5 gap-4" id="calendar-controls">
        <div className="flex items-center space-x-2">
          <div className="inline-flex rounded-lg border border-[#e6dfd5] p-0.5 bg-[#f5f2eb]">
            <button className="px-3 py-1 text-xs font-semibold text-[#85766d] hover:text-[#3c3029] rounded">Day</button>
            <button className="px-3 py-1 text-xs font-semibold bg-[#3c3029] text-white rounded shadow-sm">Week</button>
            <button className="px-3 py-1 text-xs font-semibold text-[#85766d] hover:text-[#3c3029] rounded">Month</button>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => onNavigateWeek("prev")}
              className="p-1.5 hover:bg-[#faf8f5] border border-[#e6dfd5] rounded-lg text-[#50443c] cursor-pointer"
            >
              &lt;
            </button>
            <span className="px-3 py-1 text-xs font-mono font-bold text-[#3c3029]">
              {formatDateRange()}
            </span>
            <button
              onClick={() => onNavigateWeek("next")}
              className="p-1.5 hover:bg-[#faf8f5] border border-[#e6dfd5] rounded-lg text-[#50443c] cursor-pointer"
            >
              &gt;
            </button>
          </div>

          <button
            onClick={() => onNavigateWeek("today")}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#e6dfd5] hover:bg-[#faf8f5] text-[#3c3029] rounded-lg shadow-sm cursor-pointer"
          >
            Today
          </button>
        </div>

        {/* Global Stats */}
        <div className="flex items-center space-x-4 text-xs font-mono text-[#6e5d53]">
          <div className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-[#bd6443]" />
            <span className="font-semibold text-[#3c3029]">
              {(() => {
                const totalMins = tasks.reduce((acc, t) => acc + (t.calibrated_effort || 30), 0);
                const hrs = Math.floor(totalMins / 60);
                const mins = totalMins % 60;
                return `${hrs}h ${mins}m`;
              })()}
            </span>
            <span className="text-[#85766d]">planned</span>
          </div>
          <div className="h-4 w-px bg-[#e6dfd5]" />
          <div className="flex items-center space-x-1">
            <DollarSign className="w-3.5 h-3.5 text-[#5e7d5a]" />
            <span className="font-semibold text-[#3c3029]">
              {(() => {
                const totalMins = tasks.reduce((acc, t) => acc + (t.calibrated_effort || 30), 0);
                return `$${((totalMins / 60) * HOURLY_RATE).toFixed(2)}`;
              })()}
            </span>
            <span className="text-[#85766d]">projected</span>
          </div>
        </div>
      </div>

      {/* 7 Columns Grid */}
      <div className="grid grid-cols-7 flex-1 divide-x divide-[#e6dfd5] bg-white overflow-x-auto min-w-[750px]" id="calendar-columns-grid">
        {weekDays.map((day, idx) => {
          const isToday = new Date().toDateString() === day.toDateString();
          const dayTasks = getTasksForDay(day);
          const stats = getDayStats(dayTasks);

          return (
            <div
              key={idx}
              className={`flex flex-col min-h-[500px] pb-6 ${
                isToday ? "bg-[#fcfaf5]" : ""
              }`}
            >
              {/* Day Header */}
              <div className="p-4 border-b border-[#e6dfd5] bg-stone-50/50 flex flex-col space-y-1">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isToday ? "text-[#bd6443]" : "text-[#50443c]"}`}>
                    {day.toLocaleDateString("en-US", { weekday: "short" })}, {day.getDate()}
                    {isToday && " (Today)"}
                  </span>
                  <button
                    onClick={() => onAddTaskOnDate(day)}
                    className="p-1 hover:bg-[#e6dfd5]/40 rounded text-[#85766d] hover:text-[#3c3029] transition-colors"
                    title="Add Task for this Day"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                {stats.totalMins > 0 ? (
                  <div className="flex flex-col text-[10px] font-mono text-[#85766d]">
                    <span className="font-semibold text-[#3c3029]">{stats.timeStr}</span>
                    {stats.earnings && <span className="text-[#5e7d5a]">{stats.earnings}</span>}
                  </div>
                ) : (
                  <span className="text-[10px] font-mono text-[#b0a297]">0h - $0.00</span>
                )}
              </div>

              {/* Tasks List for Day */}
              <div className="flex-1 p-3.5 space-y-3.5 overflow-y-auto max-h-[480px]">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => onSelectTask(task)}
                    className={getTaskBlockStyles(task.category, task.status === "done")}
                  >
                    {/* Block Content */}
                    <div className="flex flex-col space-y-1">
                      <span className="text-[9px] uppercase font-mono tracking-wider opacity-80">
                        {task.category}
                      </span>
                      <h3 className="text-xs font-bold leading-tight line-clamp-2">
                        {task.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-white/10">
                      <span className="text-[9px] font-mono font-bold bg-white/15 px-1.5 py-0.5 rounded">
                        ★ {task.importance}
                      </span>
                      <span className="text-[10px] font-mono font-bold opacity-90">
                        {task.calibrated_effort < 60
                          ? `${task.calibrated_effort}m`
                          : `${(task.calibrated_effort / 60).toFixed(1)}h`}
                      </span>
                    </div>
                  </div>
                ))}

                {dayTasks.length === 0 && (
                  <div className="h-full min-h-[100px] border border-dashed border-[#e6dfd5] rounded-xl flex items-center justify-center bg-[#faf8f5]/20 hover:bg-[#faf8f5]/50 transition-colors cursor-pointer group" onClick={() => onAddTaskOnDate(day)}>
                    <Plus className="w-4 h-4 text-[#b0a297] group-hover:text-[#bd6443] transition-colors" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
