import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { CHROME } from "./palette";

// Generic magnitude-by-category bar chart (one or several series).
// data: [{ x: string, [seriesKey]: number, ... }]
// series: [{ key, label, color }]
export default function CategoryBarChart({
  data,
  xKey = "x",
  series,
  height = 260,
  layout = "horizontal", // "horizontal" = categories on x-axis; "vertical" = categories on y-axis
}) {
  const isVertical = layout === "vertical";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={layout}
        margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        barGap={2}
      >
        <CartesianGrid
          horizontal={!isVertical}
          vertical={isVertical}
          stroke={CHROME.grid}
        />
        {isVertical ? (
          <>
            <XAxis
              type="number"
              tick={{ fill: CHROME.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey={xKey}
              tick={{ fill: CHROME.textSecondary, fontSize: 12 }}
              axisLine={{ stroke: CHROME.axis }}
              tickLine={false}
              width={110}
            />
          </>
        ) : (
          <>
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
              allowDecimals={false}
            />
          </>
        )}
        <Tooltip
          contentStyle={{
            background: CHROME.surface,
            border: `1px solid ${CHROME.grid}`,
            borderRadius: 6,
            fontSize: 12,
          }}
          labelStyle={{ color: CHROME.textPrimary }}
          cursor={{ fill: CHROME.grid, opacity: 0.4 }}
        />
        {series.length > 1 && (
          <Legend wrapperStyle={{ fontSize: 12, color: CHROME.textSecondary }} />
        )}
        {series.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            fill={s.color}
            radius={isVertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={40}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
