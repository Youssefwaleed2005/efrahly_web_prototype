import type { InvitationContent, TemplateStyles } from "../../types";
import { formatLongDate, formatTime, textColorFor } from "./styleUtils";

interface Props {
  styles: TemplateStyles;
  content: InvitationContent;
}

// A leafy branch drawn with SVG, colored with the design's accent color.
// It is used twice: top-left corner and (rotated) bottom-right corner.
function Branch({ color, className }: { color: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 160 160" aria-hidden="true">
      <path d="M8 152 C 40 110, 70 70, 150 10" fill="none" stroke={color} strokeWidth="2" />
      {[
        [30, 120, -40],
        [48, 98, 20],
        [62, 84, -35],
        [80, 66, 25],
        [94, 52, -30],
        [112, 38, 30],
        [128, 26, -25],
      ].map(([x, y, r], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="13"
          ry="5.5"
          fill={color}
          opacity={i % 2 === 0 ? 0.85 : 0.55}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}
      <circle cx="150" cy="10" r="5" fill={color} opacity="0.9" />
      <circle cx="20" cy="138" r="3.5" fill={color} opacity="0.7" />
    </svg>
  );
}

// Romantic botanical look: leafy branches in two corners and script names.
export function FloralLayout({ styles, content }: Props) {
  const text = textColorFor(styles.background);
  // Split "Layla & Adam" so the "&" can be styled on its own line
  const [first, second] = (content.coupleNames || "Your Names").split(/\s*&\s*/);

  return (
    <div className="inv inv-floral" style={{ background: styles.background, color: text }}>
      <Branch color={styles.primaryColor} className="inv-floral-branch top" />
      <Branch color={styles.primaryColor} className="inv-floral-branch bottom" />

      <div className="inv-floral-body">
        <p className="inv-eyebrow">Join us to celebrate the wedding of</p>

        <h1 className="inv-floral-names" style={{ fontFamily: `'${styles.fontHeading}', cursive`, color: styles.primaryColor }}>
          {first}
          {second && (
            <>
              <span className="inv-floral-amp">&amp;</span>
              {second}
            </>
          )}
        </h1>

        <p className="inv-date">{content.date ? formatLongDate(content.date) : "Your wedding date"}</p>
        {content.date && <p className="inv-time">at {formatTime(content.date)}</p>}
        <p className="inv-venue">{content.venue || "Venue"}</p>

        {content.message && <p className="inv-message">“{content.message}”</p>}
      </div>
    </div>
  );
}
