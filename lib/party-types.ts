export type PartySong = { id: string; title: string; artist: string; youtubeId: string; votes?: number; pickPower?: number; boostPower?: number; pull?: number; myPickRank?: number | null; displayOrder?: number; status?: string; playOrder?: number; queuePull?: number; startedAt?: number | null; durationSeconds?: number };
export type PartyPlayer = { id: string; displayName: string; isDemo?: number | boolean; score: number; coinBalance: number };
export type CatalogSong = { id: string; title: string; artist: string; status: string; requests: number; picks: number; requestedByMe: boolean };
export type PartyState = {
  event: { id: string; slug: string; name: string; kicker: string; status: string; autopilot: boolean };
  serverTime: number;
  round: { id: string; number: number; votingEndsAt: number; voteSeconds: number };
  songs: PartySong[];
  queue: PartySong[];
  queueRules: { size: number; cutoff: number };
  players: PartyPlayer[];
  catalog: CatalogSong[];
  totals: { realPlayers: number; votes: number; pull: number; requests: number };
  pullRules: { vote: number; picks: number[]; pickWinReward: number; winnerReward: number };
  lastWinner?: { roundNumber: number; resolvedAt: number; id: string; title: string; artist: string; madeQueue?: number | boolean } | null;
  me?: (PartyPlayer & { voteSongId: string | null; picks: string[] }) | null;
};
