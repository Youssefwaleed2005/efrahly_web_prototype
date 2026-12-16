import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface Props {
  to: string;
  children: ReactNode;
  variant?: string; // any Bootstrap button variant, e.g. "primary", "outline-secondary"
  size?: "sm" | "lg";
  className?: string;
}

// A router link that looks like a Bootstrap button (for navigation, not form submits).
export function LinkButton({ to, children, variant = "primary", size, className = "" }: Props) {
  const classes = ["btn", `btn-${variant}`, size ? `btn-${size}` : "", className].filter(Boolean).join(" ");
  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  );
}
