// Every venue that can run a Money Pullup show. The URL slug picks the venue:
// /join/<slug>, /stage/<slug>, /producer/<slug>.
// To add a venue (e.g. Zandos, Shernell's Cafe), add an entry here with its
// own songs. Only songs with a `youtubeId` can be played on the stage.

export type VenueSong = { id: string; title: string; artist: string; youtubeId?: string };

export type Venue = {
  slug: string;
  name: string;
  kicker: string;
  voteSeconds: number;
  /** Demo players fill empty seats so a small room still feels alive; they leave as real people join. */
  demoNames: string[];
  songs: VenueSong[];
};

/**
 * Starter soca playlist. Every video is an official upload (artist, label or
 * official promo channel) and passed YouTube's embed check on 2026-11-30.
 * If one stops playing, the Stage marks it unavailable and the show moves on.
 */
export const socaStarterPlaylist: VenueSong[] = [
  { id: 'famalay', title: 'Famalay', artist: 'Skinny Fabulous, Machel Montano & Bunji Garlin', youtubeId: 'SiINIZylAsA' },
  { id: 'soca-kingdom', title: 'Soca Kingdom', artist: 'Machel Montano & Superblue', youtubeId: 'NfUIDCdks5c' },
  { id: 'like-glue', title: 'Like Glue', artist: 'Sean Paul', youtubeId: '0zZ2bifb338' },
  { id: 'savannah-grass', title: 'Savannah Grass', artist: 'Kes', youtubeId: 'bXXq4RBKhtc' },
  { id: 'hello-kes', title: 'Hello', artist: 'Kes', youtubeId: '6bC5ctyjr6c' },
  { id: 'wotless', title: 'Wotless', artist: 'Kes', youtubeId: 'j7VTnU-Zyfg' },
  { id: 'differentology', title: 'Differentology', artist: 'Bunji Garlin', youtubeId: '0FWHavH6IQw' },
  { id: 'truck-on-d-road', title: 'Truck On D Road', artist: 'Bunji Garlin', youtubeId: 'jvqtZiq1Vss' },
  { id: 'like-ah-boss', title: 'Like Ah Boss', artist: 'Machel Montano', youtubeId: 'xBnXCEvEMtM' },
  { id: 'fast-wine', title: 'Fast Wine', artist: 'Machel Montano', youtubeId: 'p0JmdoSkfZ0' },
  { id: 'lucy', title: 'Lucy', artist: 'Destra Garcia', youtubeId: 'Gfgb7OSoxsc' },
  { id: 'cheers-to-life', title: 'Cheers To Life', artist: 'Voice', youtubeId: 'W2DIb1gCmBw' },
  { id: 'big-people-party', title: 'Big People Party', artist: 'Farmer Nappy', youtubeId: 'Uxw9F2KrZdQ' },
  { id: 'band-of-d-year', title: 'Band Of D Year', artist: 'Patrice Roberts & Machel Montano', youtubeId: 'RM3Y7aVwu3I' },
  { id: 'badishh', title: 'Badishh', artist: 'Nailah Blackman ft. Shenseea', youtubeId: 'yXl1iBzhXnY' },
  { id: 'run-wid-it', title: 'Run Wid It', artist: 'Mr Killa', youtubeId: 'ulrjJiyFGWI' },
  { id: 'freedom-lyrikal', title: 'Freedom', artist: 'Lyrikal', youtubeId: 'IYk6RammbbA' },
  { id: 'savannah-iwer', title: 'Savannah', artist: 'Iwer George', youtubeId: 'EnyPL8MMCvM' },
];

export const venues: Venue[] = [
  {
    slug: 'motion-sounds-2026',
    name: 'Motion Sounds UK',
    kicker: 'Live party',
    voteSeconds: 30,
    demoNames: ['Soca Sorcerer', 'Dennery Dynamo', 'Rum Shop Rockstar'],
    songs: socaStarterPlaylist,
  },
];

export function getVenue(slug: string) {
  return venues.find(venue => venue.slug === slug);
}

export function playableSongs(venue: Venue) {
  return venue.songs.filter(song => song.youtubeId);
}
