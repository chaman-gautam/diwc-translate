"use client";

import { useId, type ReactNode } from "react";

type TooltipProps = {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  delay?: "none" | "normal";
  className?: string;
};

export function Tooltip({
  content,
  children,
  position = "top",
  delay = "normal",
  className = "",
}: TooltipProps) {
  const tooltipId = useId();

  const positions = {
    top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
    left: "right-full top-1/2 mr-2 -translate-y-1/2",
    right: "left-full top-1/2 ml-2 -translate-y-1/2",
  };

  return (
    <span
      className={`group/tooltip relative inline-flex ${className}`.trim()}
    >
      <span
        aria-describedby={tooltipId}
        className="inline-flex"
      >
        {children}
      </span>

      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute z-[60] whitespace-nowrap rounded-md bg-sidebar-bg px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity ${
          delay === "normal" ? "duration-200 delay-300" : "duration-100"
        } ${positions[position]} group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100`}
      >
        {content}
      </span>
    </span>
  );
}
