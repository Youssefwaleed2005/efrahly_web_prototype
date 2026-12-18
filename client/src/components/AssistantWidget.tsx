import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { api } from "../api";
import type { ChatMessage, Template } from "../types";
import { LinkButton } from "./LinkButton";

// Questions shown as one-click buttons when the chat is empty
const SUGGESTIONS = [
  "Which design suits a garden wedding?",
  "Help me write a short invitation message",
  "How do guests RSVP?",
];

const WELCOME: ChatMessage = {
  role: "assistant",
  content: "Hi! I'm the Efrahly assistant 💍 Ask me which design suits your wedding, or anything about invitations.",
};

// Floating chat bubble (bottom-right) that talks to the local Ollama AI through our server.
export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [templates, setTemplates] = useState<Template[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  // When the chat opens: load the AI model in the background (warm-up),
  // and load the designs so we can show "Use this design" buttons under answers.
  useEffect(() => {
    if (!open) return;
    api.warmUpAssistant().catch(() => {});
    if (templates.length === 0) api.getTemplates().then(setTemplates).catch(() => {});
  }, [open, templates.length]);

  // Keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || thinking) return;

    const next: ChatMessage[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError("");
    setThinking(true);
    let answer = "";
    try {
      // Send the conversation without the welcome message (the server adds its own instructions).
      // Each new piece of text is added to the last message, so the answer "types itself".
      await api.askAssistant(next.filter((m) => m !== WELCOME), (text) => {
        answer += text;
        setThinking(false);
        setMessages([...next, { role: "assistant", content: answer }]);
      });
      if (!answer) setMessages([...next, { role: "assistant", content: "Sorry, I couldn't answer that. Try again?" }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  // Designs mentioned by name in an answer get a shortcut button
  const mentioned = (text: string) => templates.filter((t) => text.toLowerCase().includes(t.name.toLowerCase()));

  if (!open) {
    return (
      <button type="button" className="assistant-fab" onClick={() => setOpen(true)} aria-label="Open AI assistant">
        ✨ <span className="d-none d-sm-inline">Ask Efrahly AI</span>
      </button>
    );
  }

  return (
    <div className="assistant-panel" role="dialog" aria-label="Efrahly AI assistant">
      <div className="assistant-header">
        <div>
          <strong>Efrahly AI</strong>
          <div className="small opacity-75">Runs locally with Ollama</div>
        </div>
        <button type="button" className="btn-close btn-close-white" onClick={() => setOpen(false)} aria-label="Close" />
      </div>

      <div className="assistant-body">
        {messages.map((m, i) => (
          <div key={i} className={`assistant-msg ${m.role}`}>
            {/* Remove markdown "**" so bold markers don't show as stars */}
            <div className="assistant-bubble">{m.content.replace(/\*\*/g, "")}</div>
            {m.role === "assistant" && m !== WELCOME && mentioned(m.content).length > 0 && (
              <div className="d-flex flex-wrap gap-1 mt-1">
                {mentioned(m.content).map((t) => (
                  <LinkButton key={t._id} to={`/editor?template=${t._id}`} size="sm" variant="outline-primary">
                    Use {t.name}
                  </LinkButton>
                ))}
              </div>
            )}
          </div>
        ))}

        {messages.length === 1 && (
          <div className="d-flex flex-column gap-1 mt-2">
            {SUGGESTIONS.map((s) => (
              <Button key={s} size="sm" variant="light" className="text-start assistant-suggestion" onClick={() => send(s)}>
                {s}
              </Button>
            ))}
          </div>
        )}

        {thinking && (
          <div className="assistant-msg assistant">
            <div className="assistant-bubble text-muted">
              <Spinner animation="grow" size="sm" /> Thinking…
            </div>
          </div>
        )}
        {error && <div className="alert alert-warning small py-2 mt-2 mb-0">{error}</div>}
        <div ref={bottomRef} />
      </div>

      <Form className="assistant-input" onSubmit={handleSubmit}>
        <Form.Control
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about designs, messages, RSVPs…"
          maxLength={500}
          disabled={thinking}
          aria-label="Your question"
        />
        <Button type="submit" disabled={thinking || !input.trim()}>
          Send
        </Button>
      </Form>
    </div>
  );
}
