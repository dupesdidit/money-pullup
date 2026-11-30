'use client';

import { useEffect, useRef, useState } from 'react';
import type { PartyState } from '@/lib/party-types';

export const POLL_MS = 1500;

type Result = { state?: PartyState; error?: string };

export async function partyFetch(slug: string, options: { token?: string; body?: Record<string, unknown> } = {}): Promise<Result> {
  try {
    const response = await fetch(`/api/events/${slug}`, {
      method: options.body ? 'POST' : 'GET',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(options.token ? { 'x-party-token': options.token } : {}) },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const json = await response.json() as PartyState & { error?: string };
    return response.ok ? { state: json as PartyState } : { error: json.error ?? 'Try that again.' };
  } catch {
    return { error: 'Connection lost — retrying…' };
  }
}

/** Keeps one screen in step with the shared show: polls the server and corrects for clock drift. */
export function useParty(slug: string, token?: string, enabled = true) {
  const [state, setState] = useState<PartyState | null>(null);
  const [offline, setOffline] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const skew = useRef(0); // serverTime - local time, so every screen counts down together

  const accept = (next: PartyState) => {
    skew.current = next.serverTime - Date.now();
    setState(next);
    setOffline(false);
  };

  const refresh = async () => {
    const result = await partyFetch(slug, { token });
    if (result.state) accept(result.state);
    else setOffline(true);
    return result;
  };

  useEffect(() => {
    if (!enabled) return;
    void refresh();
    const poll = window.setInterval(() => { void refresh(); }, POLL_MS);
    const clock = window.setInterval(() => setNow(Date.now() + skew.current), 250);
    return () => { window.clearInterval(poll); window.clearInterval(clock); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, token, enabled]);

  const secondsLeft = state ? Math.max(0, Math.ceil((state.round.votingEndsAt - now) / 1000)) : 0;
  const winnerVisible = Boolean(state?.lastWinner && now - Number(state.lastWinner.resolvedAt) < 7000);
  const playing = state?.queue.find(song => song.status === 'PLAYING');
  const upNext = state?.queue.filter(song => song.status === 'QUEUED') ?? [];

  return { state, accept, refresh, offline, now, secondsLeft, winnerVisible, playing, upNext };
}

export const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
