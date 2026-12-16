import type { Template, TemplateStyles } from "../../types";

// Final look = the template's styles, with the host's overrides on top.
// The editor preview and the live invitation both use this, so they always match.
export function resolveStyles(
  template: Template,
  overrides: { primaryColor?: string } = {}
): TemplateStyles {
  return { ...template.styles, ...overrides };
}

// Picks dark or light text so it stays readable on any background color.
export function textColorFor(background: string): string {
  const hex = background.replace("#", "");
  if (hex.length !== 6) return "#2b2b2b";
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 140 ? "#2b2b2b" : "#f5f1e8";
}

export function formatLongDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Date to be announced";
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
}
