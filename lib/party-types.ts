export type PartySong = { id: string; title: string; artist: string; youtubeId: string; votes?: number; boostPower?: number; displayOrder?: number; status?: string; playOrder?: number };
export type PartyPlayer = { id: string; displayName: string; isDemo?: number | boolean; score: number; coinBalance: number };
export type CatalogSong = { id: string; title: string; artist: string; requests: number; requestedByMe: boolean };
export type PartyState = {
  event: { id: string; slug: string; name: string; kicker: string; status: string; autopilot: boolean };
  serverTime: number;
  round: { id: string; number: number; votingEndsAt: number; voteSeconds: number };
  songs: PartySong[];
  queue: PartySong[];
  players: PartyPlayer[];
  catalog: CatalogSong[];
  totals: { realPlayers: number; votes: number; requests: number };
  lastWinner?: { roundNumber: number; resolvedAt: number; id: string; title: string; artist: string } | null;
  me?: (PartyPlayer & { voteSongId: string | null }) | null;
};
