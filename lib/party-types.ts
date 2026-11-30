export type PartySong = { id: string; title: string; artist: string; youtubeId: string; votes?: number; boostPower?: number; displayOrder?: number; status?: string; playOrder?: number };
export type PartyPlayer = { id: string; displayName: string; isDemo?: number | boolean; score: number; coinBalance: number };
export type PartyState = {
  event: { id: string; slug: string; name: string; status: string };
  serverTime: number;
  round: { id: string; number: number; votingEndsAt: number };
  songs: PartySong[];
  queue: PartySong[];
  players: PartyPlayer[];
  lastWinner?: { roundNumber: number; resolvedAt: number; id: string; title: string; artist: string } | null;
  me?: PartyPlayer | null;
};
