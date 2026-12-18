import type { InvitationContent, TemplateStyles } from "../../types";
import { formatTime, textColorFor } from "./styleUtils";

interface Props {
  styles: TemplateStyles;
  content: InvitationContent;
}

// Left-aligned, editorial look with the date as a large graphic element.
export function ModernLayout({ styles, content }: Props) {
  const text = textColorFor(styles.background);
  const d = content.date ? new Date(content.date) : null;
  const valid = d && !Number.isNaN(d.getTime());
  const pad = (n: number) => String(n).padStart(2, "0");
  // "Layla & Adam" -> "L&A", shown very large and faint behind the text
  const initials = (content.coupleNames || "")
    .split(/\s*&\s*/)
    .map((name) => name.trim()[0] ?? "")
    .filter(Boolean)
    .join("&");

  return (
    <div className="inv inv-modern" style={{ background: styles.background, color: text }}>
      {initials && (
        <span className="inv-modern-monogram" style={{ color: styles.primaryColor }} aria-hidden="true">
          {initials}
        </span>
      )}
      <div className="inv-modern-bar" style={{ background: styles.primaryColor }} />

      <p className="inv-eyebrow" style={{ color: styles.primaryColor }}>
        We're getting married
      </p>

      <h1 className="inv-modern-names" style={{ fontFamily: `'${styles.fontHeading}', sans-serif` }}>
        {content.coupleNames || "Your Names"}
      </h1>

      <div className="inv-modern-date" style={{ color: styles.primaryColor }}>
        {valid ? (
          <>
            <span>{pad(d.getDate())}</span>
            <span className="inv-modern-dot">·</span>
            <span>{pad(d.getMonth() + 1)}</span>
            <span className="inv-modern-dot">·</span>
            <span>{d.getFullYear()}</span>
          </>
        ) : (
          <span>DD · MM · YYYY</span>
        )}
      </div>

      <div className="inv-modern-details">
        {valid && <p className="mb-1">{formatTime(content.date)}</p>}
        <p className="mb-0">{content.venue || "Venue"}</p>
      </div>

      {content.message && <p className="inv-message text-start">{content.message}</p>}
    </div>
  );
}
