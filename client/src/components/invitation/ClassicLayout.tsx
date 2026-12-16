import type { InvitationContent, TemplateStyles } from "../../types";
import { formatLongDate, formatTime, textColorFor } from "./styleUtils";

interface Props {
  styles: TemplateStyles;
  content: InvitationContent;
}

// Centered, framed card: a traditional printed-invitation look.
export function ClassicLayout({ styles, content }: Props) {
  const text = textColorFor(styles.background);

  return (
    <div className="inv inv-classic" style={{ background: styles.background, color: text }}>
      <div className="inv-classic-frame" style={{ borderColor: styles.primaryColor }}>
        <p className="inv-eyebrow">Together with their families</p>

        <h1
          className="inv-classic-names"
          style={{ fontFamily: `'${styles.fontHeading}', serif`, color: styles.primaryColor }}
        >
          {content.coupleNames || "Your Names"}
        </h1>

        <p className="inv-lead">request the pleasure of your company at their wedding</p>

        <div className="inv-divider" style={{ background: styles.primaryColor }} />

        <p className="inv-date">{content.date ? formatLongDate(content.date) : "Your wedding date"}</p>
        {content.date && <p className="inv-time">at {formatTime(content.date)}</p>}
        <p className="inv-venue">{content.venue || "Venue"}</p>

        {content.message && <p className="inv-message">“{content.message}”</p>}
      </div>
    </div>
  );
}
