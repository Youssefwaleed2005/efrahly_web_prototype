import type { InvitationContent, TemplateStyles } from "../../types";
import { formatTime, textColorFor } from "./styleUtils";

interface Props {
  styles: TemplateStyles;
  content: InvitationContent;
}

// Elegant arched window in the middle of the card, with the date split into
// weekday | day | month-year like a printed boutique invitation.
export function ArchLayout({ styles, content }: Props) {
  const text = textColorFor(styles.background);
  const d = content.date ? new Date(content.date) : null;
  const valid = d && !Number.isNaN(d.getTime());

  return (
    <div className="inv inv-arch" style={{ background: styles.background, color: text }}>
      <div
        className="inv-arch-window"
        style={{
          borderColor: styles.primaryColor,
          // A soft tint of the accent color mixed into the background
          background: `color-mix(in srgb, ${styles.primaryColor} 10%, ${styles.background})`,
        }}
      >
        <span className="inv-arch-star" style={{ color: styles.primaryColor }}>
          ✦
        </span>
        <p className="inv-eyebrow">The wedding of</p>

        <h1 className="inv-arch-names" style={{ fontFamily: `'${styles.fontHeading}', serif`, color: styles.primaryColor }}>
          {content.coupleNames || "Your Names"}
        </h1>

        <div className="inv-arch-date" style={{ borderColor: styles.primaryColor }}>
          {valid ? (
            <>
              <span>{d.toLocaleDateString("en-GB", { weekday: "long" })}</span>
              <strong style={{ color: styles.primaryColor }}>{d.getDate()}</strong>
              <span>{d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span>
            </>
          ) : (
            <span className="inv-arch-date-empty">Your wedding date</span>
          )}
        </div>

        {valid && <p className="inv-time">{formatTime(content.date)}</p>}
        <p className="inv-venue">{content.venue || "Venue"}</p>

        {content.message && <p className="inv-message">“{content.message}”</p>}
      </div>
    </div>
  );
}
