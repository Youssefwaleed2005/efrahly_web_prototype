// Full public link for an invitation, e.g. http://localhost:5173/i/3f9a1c2b
export function invitationUrl(slug: string) {
  return `${window.location.origin}/i/${slug}`;
}
