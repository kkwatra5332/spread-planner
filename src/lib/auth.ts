type TokenedEvent = { hostToken: string; guestToken: string };

// Every mutating request carries the token from the link the person opened.
// It's not per-guest identity (that's guestId) — it's proof they were
// actually invited to this event.
export function roleForToken(event: TokenedEvent, token: string | null): "host" | "guest" | null {
  if (!token) return null;
  if (token === event.hostToken) return "host";
  if (token === event.guestToken) return "guest";
  return null;
}
