"use client";

import type { CSSProperties } from "react";

export function Range({
  value,
  onChange,
  label,
  min = 0,
  max = 1,
  step = 0.01,
  valueText,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  valueText?: string;
  className?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className={`range ${className ?? ""}`}
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      aria-valuetext={valueText ?? `${Math.round(pct)} foiz`}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      style={{ ["--fill" as string]: `${pct}%` } as CSSProperties}
    />
  );
}
