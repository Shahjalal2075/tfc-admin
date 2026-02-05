import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ArrowUpRight, TrendingUp } from "lucide-react";

const glass =
  "rounded-3xl border border-white/40 bg-white/30 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.12)]";

const pillBase =
  "px-4 py-2 rounded-2xl text-sm font-extrabold border transition-all";
const pillActive = "bg-white/55 border-white/70 shadow";
const pillIdle = "bg-white/25 border-white/35 hover:bg-white/40";

const Card = ({ title, value, sub }) => (
  <motion.div
    whileHover={{ y: -6 }}
    transition={{ type: "spring", stiffness: 260, damping: 18 }}
    className={`${glass} p-5`}
  >
    <p className="text-sm text-gray-700 font-semibold">{title}</p>
    <h3 className="mt-2 text-3xl font-extrabold text-gray-900">{value}</h3>
    {sub ? (
      <p className="mt-2 text-xs text-gray-700/70 font-medium">{sub}</p>
    ) : null}
  </motion.div>
);

function daysInMonth(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth();
  return new Date(y, m + 1, 0).getDate();
}

// Week starts Saturday (Bangladesh context).
// Saturday index is 6 (Sun=0..Sat=6)
function startOfWeekSaturday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = (day - 6 + 7) % 7; // how many days since Saturday
  date.setDate(date.getDate() - diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatMonthLabel(date) {
  return date.toLocaleString("en-GB", { month: "short" }) + " " + date.getFullYear();
}

function formatWeekLabel(startDate) {
  // e.g. "Wk 03 (Jan 18)"
  const m = startDate.toLocaleString("en-GB", { month: "short" });
  const dd = String(startDate.getDate()).padStart(2, "0");
  // week number (ISO-like but we just show last 26 sequential labels)
  return `${m} ${dd}`;
}

// Demo data generator (replace with API later)
function makeSeries(mode) {
  const now = new Date();

  if (mode === "day") {
    const totalDays = daysInMonth(now);
    return Array.from({ length: totalDays }, (_, i) => {
      const day = i + 1;
      // demo wave
      const v = Math.max(
        0,
        Math.round(20 + 12 * Math.sin((day / totalDays) * Math.PI * 2) + (day % 7) * 2)
      );
      return { label: String(day), orders: v };
    });
  }

  if (mode === "week") {
    const start = startOfWeekSaturday(now);
    // last 26 weeks including current
    return Array.from({ length: 26 }, (_, idx) => {
      const wStart = new Date(start);
      wStart.setDate(wStart.getDate() - (25 - idx) * 7);
      const v = Math.max(0, Math.round(120 + 35 * Math.sin(idx / 2) + (idx % 5) * 8));
      return { label: formatWeekLabel(wStart), orders: v };
    });
  }

  // month: last 24 months (current year 12 + last year 12)
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  first.setMonth(first.getMonth() - 23);

  return Array.from({ length: 24 }, (_, idx) => {
    const d = new Date(first);
    d.setMonth(first.getMonth() + idx);
    const v = Math.max(0, Math.round(420 + 90 * Math.sin(idx / 2.4) + (idx % 4) * 25));
    return { label: d.toLocaleString("en-GB", { month: "short" }), orders: v };
  });
}

const CompareBar = ({ title, aLabel, aValue, bLabel, bValue }) => {
  const total = Math.max(1, aValue + bValue);
  const aPct = Math.round((aValue / total) * 100);
  const bPct = 100 - aPct;

  return (
    <div className="rounded-3xl border border-white/30 bg-white/20 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-extrabold text-gray-900">{title}</p>
        <div className="flex items-center gap-1 text-gray-900/70">
          <TrendingUp className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-gray-700/80">
          <span>{aLabel}</span>
          <span>{aValue}</span>
        </div>

        <div className="h-3 w-full rounded-full bg-white/30 overflow-hidden border border-white/35">
          <div
            className="h-full bg-white/70"
            style={{ width: `${aPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-semibold text-gray-700/80">
          <span>{bLabel}</span>
          <span>{bValue}</span>
        </div>

        <div className="h-3 w-full rounded-full bg-white/30 overflow-hidden border border-white/35">
          <div
            className="h-full bg-white/50"
            style={{ width: `${bPct}%` }}
          />
        </div>

        <p className="pt-2 text-[11px] text-gray-700/60">
          Ratio: {aPct}% vs {bPct}%
        </p>
      </div>
    </div>
  );
};

export default function Overview() {
  const [mode, setMode] = useState("day"); // day | week | month

  // 🔁 Demo stats (later: replace with API summary)
  const stats = useMemo(
    () => ({
      today: 42,
      yesterday: 36,
      thisWeek: 280,
      lastWeek: 255,
      thisMonth: 1180,
      lastMonth: 1050,

      totalOrders: 12840,
      pending: 124,
      canceled: 18, // ← যদি বাজে লাগে remove করবে
      processing: 76,
      delivered: 12110,
    }),
    []
  );

  const series = useMemo(() => makeSeries(mode), [mode]);

  return (
    <div className="space-y-6">
      {/* ✅ Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <Card title="Today Orders" value={stats.today} sub="Auto updates from live orders" />
        <Card title="This Week Orders" value={stats.thisWeek} sub="Week starts Saturday" />
        <Card title="This Month Orders" value={stats.thisMonth} sub="Current month total" />
      </div>

      {/* ✅ Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <Card title="Yesterday Orders" value={stats.yesterday} />
        <Card title="Last Week Orders" value={stats.lastWeek} />
        <Card title="Last Month Orders" value={stats.lastMonth} />
      </div>

      {/* ✅ Row 3 (5 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
        <Card title="Total Orders" value={stats.totalOrders} />
        <Card title="Pending Orders" value={stats.pending} />
        {/* ❌ যদি design osundor লাগে, এই card টা remove করে দাও */}
        <Card title="Canceled Orders" value={stats.canceled} />
        <Card title="Order Processing" value={stats.processing} />
        <Card title="Order Delivered" value={stats.delivered} />
      </div>

      {/* ✅ Graph + Comparisons */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <div className={`${glass} p-6 hidden lg:block xl:col-span-2`}>
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="min-w-0">
              <h3 className="text-lg font-extrabold text-gray-900">
                Orders Trend
              </h3>
              <p className="text-sm text-gray-700/70">
                {mode === "day"
                  ? "Current month day-wise (1 → 30/31)"
                  : mode === "week"
                  ? "Last 26 weeks (week starts Saturday)"
                  : "Last 24 months (this year + last year)"}
              </p>
            </div>

            <div className="md:ml-auto flex items-center gap-2">
              <button
                onClick={() => setMode("day")}
                className={`${pillBase} ${mode === "day" ? pillActive : pillIdle}`}
              >
                Day
              </button>
              <button
                onClick={() => setMode("week")}
                className={`${pillBase} ${mode === "week" ? pillActive : pillIdle}`}
              >
                Week
              </button>
              <button
                onClick={() => setMode("month")}
                className={`${pillBase} ${mode === "month" ? pillActive : pillIdle}`}
              >
                Month
              </button>
            </div>
          </div>

          <div className="mt-6 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ left: 4, right: 18, top: 6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12 }}
                  interval={mode === "day" ? 2 : mode === "week" ? 2 : 0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="orders"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Comparisons */}
        <div className="space-y-4">
          <div className={`${glass} p-6`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-900">Compare</h3>
              <div className="flex items-center gap-1 text-gray-900/70">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>
            <p className="mt-1 text-sm text-gray-700/70">
              Quick snapshot vs previous period
            </p>

            <div className="mt-5 space-y-3">
              <CompareBar
                title="Today vs Yesterday"
                aLabel="Today"
                aValue={stats.today}
                bLabel="Yesterday"
                bValue={stats.yesterday}
              />
              <CompareBar
                title="This Week vs Last Week"
                aLabel="This Week"
                aValue={stats.thisWeek}
                bLabel="Last Week"
                bValue={stats.lastWeek}
              />
              <CompareBar
                title="This Month vs Last Month"
                aLabel="This Month"
                aValue={stats.thisMonth}
                bLabel="Last Month"
                bValue={stats.lastMonth}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
