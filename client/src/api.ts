// All calls to the backend go through this file.
import type { Invitation, RsvpResponse, Template, User } from "./types";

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
    message: string;
    styleOverrides: { primaryColor?: string };
  }) => request<Invitation>("/invitations", post(body)),

  getMyInvitations: (userId: string) =>
    request<Invitation[]>(`/invitations?userId=${encodeURIComponent(userId)}`),

  getInvitationBySlug: (slug: string) =>
    request<Invitation>(`/invitations/slug/${encodeURIComponent(slug)}`),

  getResponses: (invitationId: string) =>
    request<RsvpResponse[]>(`/invitations/${invitationId}/responses`),

  submitRsvp: (body: {
    invitationId: string;
    guestName: string;
    attending: boolean;
    guestCount: number;
    mealChoice: string | null;
    message: string;
  }) => request<RsvpResponse>("/responses", post(body)),
};
