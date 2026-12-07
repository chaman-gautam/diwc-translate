import type { HTMLAttributes } from "react";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  width?: string | number;
  height?: string | number;
  variant?: "text" | "circular" | "rectangular";
};

const variantStyles = {
  text: "rounded-md",
  circular: "rounded-full",
  rectangular: "rounded-lg",
};

export function Skeleton({
  width,
  height,
  variant = "rectangular",
  className = "",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        ...style,
      }}
      className={[
        "animate-pulse bg-border/60",
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
