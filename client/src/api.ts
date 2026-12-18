// All calls to the backend go through this file.
import type { ChatMessage, Invitation, MapLocation, RsvpResponse, Template, User } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

// Sends a request and returns the JSON. If the server answers with an error
// ({ error: "..." }), throws an Error with that message so forms can show it.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Is it running?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? "Something went wrong");
  }
  return data as T;
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<User>("/users/register", post(body)),

  login: (body: { email: string; password: string }) => request<User>("/users/login", post(body)),

  getTemplates: () => request<Template[]>("/templates"),

  createInvitation: (body: {
    userId: string;
    templateId: string;
    coupleNames: string;
    date: string;
    venue: string;
    location?: MapLocation;
    message: string;
    styleOverrides: { primaryColor?: string };
  }) => request<Invitation>("/invitations", post(body)),

  getMyInvitations: (userId: string) =>
    request<Invitation[]>(`/invitations?userId=${encodeURIComponent(userId)}`),

  getInvitationBySlug: (slug: string) =>
    request<Invitation>(`/invitations/slug/${encodeURIComponent(slug)}`),

  getResponses: (invitationId: string) =>
    request<RsvpResponse[]>(`/invitations/${invitationId}/responses`),

  // Tells the server to load the AI model in the background (called when the chat opens)
  warmUpAssistant: () => request<{ ok: boolean }>("/assistant/warmup", { method: "POST" }),

  // Asks the AI and calls onText with each new piece of the answer as it arrives
  askAssistant: async (messages: ChatMessage[], onText: (text: string) => void) => {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/assistant`, {
        headers: { "Content-Type": "application/json" },
        ...post({ messages }),
      });
    } catch {
      throw new Error("Cannot reach the server. Is it running?");
    }
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Something went wrong");
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      onText(decoder.decode(value, { stream: true }));
    }
  },

  submitRsvp: (body: {
    invitationId: string;
    guestName: string;
    attending: boolean;
    guestCount: number;
    message: string;
  }) => request<RsvpResponse>("/responses", post(body)),
};
