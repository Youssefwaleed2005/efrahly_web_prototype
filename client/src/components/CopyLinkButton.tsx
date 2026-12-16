import { useState } from "react";
import { Button } from "react-bootstrap";
import type { ButtonProps } from "react-bootstrap";

// Copies a link to the clipboard and shows "Copied!" for 2 seconds.
export function CopyLinkButton({ url, ...props }: { url: string } & ButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for browsers that block the clipboard API
      window.prompt("Copy this link:", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="outline-primary" {...props} onClick={copy}>
      {copied ? "Copied!" : "Copy link"}
    </Button>
  );
}
