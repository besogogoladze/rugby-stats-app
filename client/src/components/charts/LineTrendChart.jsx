import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { CHROME } from "./palette";

// Generic trend-over-time line chart.
// data: [{ x: string, [seriesKey]: number, ... }]
// series: [{ key, label, color }]
export default function LineTrendChart({
  data,
  xKey = "x",
  series,
  height = 260,
  unit = "",
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={CHROME.grid} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: CHROME.muted, fontSize: 12 }}
          axisLine={{ stroke: CHROME.axis }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: CHROME.muted, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={36}
          unit={unit}
        />
        <Tooltip
          contentStyle={{
            background: CHROME.surface,
            border: `1px solid ${CHROME.grid}`,
            borderRadius: 6,
            fontSize: 12,
          }}
          labelStyle={{ color: CHROME.textPrimary }}
        />
        {series.length > 1 && (
          <Legend wrapperStyle={{ fontSize: 12, color: CHROME.textSecondary }} />
        )}
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            strokeWidth={2}
            dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
