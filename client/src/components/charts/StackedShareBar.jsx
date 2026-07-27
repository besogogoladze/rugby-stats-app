import React from "react";
import { Typography } from "antd";
import { CHROME } from "./palette";

const { Text } = Typography;

// Part-to-whole share for a small, fixed set of segments (≤4).
// segments: [{ key, label, value, color }]
export default function StackedShareBar({ segments, height = 28 }) {
  const total = segments.reduce((sum, s) => sum + (s.value || 0), 0);

  return (
    <div>
      <div
        className="flex overflow-hidden"
        style={{ height, borderRadius: height / 2, background: CHROME.grid }}
      >
        {segments.map((s, i) => {
          const pct = total ? (s.value / total) * 100 : 0;
          if (pct <= 0) return null;
          return (
            <div
              key={s.key}
              title={`${s.label}: ${s.value} (${pct.toFixed(0)}%)`}
              className="transition-[width] duration-300 ease-in-out"
              style={{
                width: `${pct}%`,
                background: s.color,
                marginLeft: i === 0 ? 0 : 2,
              }}
            />
          );
        })}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-4">
        {segments.map((s) => {
          const pct = total ? (s.value / total) * 100 : 0;
          return (
            <div key={s.key} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: s.color }}
              />
              <Text style={{ color: CHROME.textSecondary }}>
                {s.label}: <strong style={{ color: CHROME.textPrimary }}>{s.value}</strong>{" "}
                <Text type="secondary">({pct.toFixed(0)}%)</Text>
              </Text>
            </div>
          );
        })}
      </div>
    </div>
  );
}
