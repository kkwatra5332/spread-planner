"use client";

import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";

// No accounts in the MVP: a host is whoever holds the host link for this
// event, and a guest is identified by a random id this browser generates
// once and reuses on every later visit. Whichever token the link carried
// (host or guest) is remembered so a page refresh doesn't lose access.
export function useIdentity(
  eventId: string,
  hostTokenFromUrl: string | null,
  guestTokenFromUrl: string | null
) {
  const [guestId, setGuestId] = useState("");
  const [guestName, setGuestNameState] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // localStorage only exists in the browser, so this has to run post-mount —
  // reading it during render would desync the server and client HTML.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const guestIdKey = `spread:${eventId}:guestId`;
    const guestNameKey = `spread:${eventId}:guestName`;
    const hostTokenKey = `spread:${eventId}:hostToken`;
    const guestTokenKey = `spread:${eventId}:guestToken`;

    let storedGuestId = localStorage.getItem(guestIdKey);
    if (!storedGuestId) {
      storedGuestId = uuidv4();
      localStorage.setItem(guestIdKey, storedGuestId);
    }
    setGuestId(storedGuestId);
    setGuestNameState(localStorage.getItem(guestNameKey) ?? "");

    if (hostTokenFromUrl) localStorage.setItem(hostTokenKey, hostTokenFromUrl);
    if (guestTokenFromUrl) localStorage.setItem(guestTokenKey, guestTokenFromUrl);

    const storedHostToken = localStorage.getItem(hostTokenKey);
    const storedGuestToken = localStorage.getItem(guestTokenKey);

    setIsHost(Boolean(storedHostToken));
    setAccessToken(storedHostToken ?? storedGuestToken);
    setReady(true);
  }, [eventId, hostTokenFromUrl, guestTokenFromUrl]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function setGuestName(name: string) {
    localStorage.setItem(`spread:${eventId}:guestName`, name);
    setGuestNameState(name);
  }

  return { guestId, guestName, setGuestName, isHost, accessToken, ready };
}

export type Identity = ReturnType<typeof useIdentity>;
