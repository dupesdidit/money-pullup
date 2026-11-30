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

export const venues: Venue[] = [
  {
    slug: 'motion-sounds-2026',
    name: 'Motion Sounds UK',
    kicker: 'Live party',
    voteSeconds: 30,
    demoNames: ['Soca Sorcerer', 'Dennery Dynamo', 'Rum Shop Rockstar'],
    songs: [
      { id: 'famalay', title: 'Famalay', artist: 'Skinny Fabulous, Machel Montano & Bunji Garlin', youtubeId: 'SiINIZylAsA' },
      { id: 'like-glue', title: 'Like Glue', artist: 'Sean Paul', youtubeId: '0zZ2bifb338' },
      { id: 'soca-kingdom', title: 'Soca Kingdom', artist: 'Machel Montano & Superblue', youtubeId: 'NfUIDCdks5c' },
    ],
  },
];

export function getVenue(slug: string) {
  return venues.find(venue => venue.slug === slug);
}

export function playableSongs(venue: Venue) {
  return venue.songs.filter(song => song.youtubeId);
}
