import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TrendingUp } from "lucide-react";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;

  return (
    <div className="rounded-lg border border-[#c2c8c5] bg-white p-3 text-xs shadow-md dark:border-zinc-600 dark:bg-zinc-800">
      <p className="font-semibold text-[#0b1c30] dark:text-zinc-100">
        {data.fullDate}
      </p>
      <p className="mt-1 text-[#424846] dark:text-zinc-300">
        Type: <span className="font-medium">{data.interviewType || "Interview"}</span>
      </p>
      <p className="mt-0.5 text-[#006c49] dark:text-emerald-400">
        Score: <span className="font-bold">{data.score}/100</span>
      </p>
    </div>
  );
};

const ScoreChart = ({ results = [] }) => {
  const chartData = [...results]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((item) => {
      const d = new Date(item.date);
      return {
        dateLabel: d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        fullDate: d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        interviewType: item.interviewType,
        score: item.score,
      };
    });

  // Give each data point enough breathing room; scroll horizontally if it overflows
  const minChartWidth = Math.max(chartData.length * 64, 320);

  return (
    <div className="col-span-1 rounded-xl border border-[#c2c8c5] bg-white p-5 shadow-sm dark:border-zinc-600 dark:bg-zinc-800 md:col-span-12 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp size={20} className="text-[#006c49] dark:text-emerald-400" />
          <h2 className="text-lg font-semibold text-[#0b1c30] dark:text-zinc-100">
            Score Over Time
          </h2>
        </div>
        {chartData.length > 5 && (
          <span className="text-xs text-[#727876] dark:text-zinc-400 md:hidden">
            Scroll →
          </span>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-[#c2c8c5] text-center dark:border-zinc-600">
          <p className="text-sm font-semibold text-[#051916] dark:text-zinc-100">
            No interview scores yet
          </p>
          <p className="mt-1 text-xs text-[#424846] dark:text-zinc-400">
            Complete an interview to start tracking your progress.
          </p>
        </div>
      ) : (
        <div className="custom-scrollbar w-full overflow-x-auto pb-2">
          <div className="h-64 w-full" style={{ minWidth: `${minChartWidth}px` }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#c2c8c5"
                  strokeOpacity={0.4}
                />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 12, fill: "#727876" }}
                  axisLine={{ stroke: "#c2c8c5" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "#727876" }}
                  axisLine={{ stroke: "#c2c8c5" }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#006c49"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#006c49", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#006c49" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreChart;