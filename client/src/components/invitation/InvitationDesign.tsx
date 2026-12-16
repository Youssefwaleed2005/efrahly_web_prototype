import type { InvitationContent, Template } from "../../types";
import { ClassicLayout } from "./ClassicLayout";
import { ModernLayout } from "./ModernLayout";
import { resolveStyles } from "./styleUtils";

interface Props {
  template: Template;
  styleOverrides?: { primaryColor?: string };
  content: InvitationContent;
}

// Picks the React component named by template.layout and passes it the final styles.
// To add a new layout: create the component and add it here.
export function InvitationDesign({ template, styleOverrides, content }: Props) {
  const styles = resolveStyles(template, styleOverrides);

  switch (template.layout) {
    case "modern":
      return <ModernLayout styles={styles} content={content} />;
    case "classic":
    default:
      return <ClassicLayout styles={styles} content={content} />;
  }
}
