// src/components/charts/Sparkline.tsx
"use client";

import { useId } from "react";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  showArea?: boolean;
}

export function Sparkline({
  data,
  width = 120,
  height = 36,
  color = "hsl(252, 100%, 68%)",
  strokeWidth = 2,
  showArea = true,
}: SparklineProps) {
  // useId() produces a stable ID that matches between SSR and client hydration
  const uid = useId();
  const id = `sparkline-gradient-${uid.replace(/:/g, "")}`;

  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const pad = strokeWidth;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const points = data.map((val, i) => ({
    x: pad + (i / (data.length - 1)) * innerW,
    y: pad + (1 - (val - min) / range) * innerH,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");

  const areaD =
    `${pathD} ` +
    `L ${points[points.length - 1].x.toFixed(2)} ${height} ` +
    `L ${points[0].x.toFixed(2)} ${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showArea && <path d={areaD} fill={`url(#${id})`} />}
      <path d={pathD} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      {/* Last point dot */}
      <circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r={3}
        fill={color}
        className="animate-pulse"
      />
    </svg>
  );
}
