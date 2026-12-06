import type { HTMLAttributes, ReactNode } from "react";
import styles from "./status-badge.module.css";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "error";

export type StatusBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  tone?: BadgeTone;
  children: ReactNode;
};

export function StatusBadge({ tone = "neutral", className, children, ...props }: StatusBadgeProps) {
  return (
    <span {...props} className={[styles.badge, styles[tone], className].filter(Boolean).join(" ")}>
      <span aria-hidden="true" className={styles.dot} />
      {children}
    </span>
  );
}
