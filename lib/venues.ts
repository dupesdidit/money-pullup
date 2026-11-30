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

/**
 * 2026 St Lucian soca releases, from the official JulianspromosTV playlist
 * "2026 St Lucian Soca Music Releases (OFFICIAL)". 47 of its 49 videos: the
 * Jamboree Weekend promo and a duplicate "Goodie Pack" visualizer are left out.
 * All passed YouTube's embed check on 2026-11-30.
 */
export const stLucianSoca2026: VenueSong[] = [
  { id: "slu26-work-on-pause-arthur-allain-x-intl-stephen", title: "Work On Pause", artist: "Arthur Allain x Int’l Stephen", youtubeId: "WkImsEMwomc" },
  { id: "slu26-even-if-she-crying-shemmy-j", title: "Even If She Crying", artist: "Shemmy J", youtubeId: "ktXcOlkRnfM" },
  { id: "slu26-everything-shemmy-j", title: "Everything", artist: "Shemmy J", youtubeId: "-FE01LhrSmo" },
  { id: "slu26-push-love-wilburne", title: "Push Love", artist: "Wilburne", youtubeId: "4KpZoR4N0W0" },
  { id: "slu26-white-vs-brown-eempey-slicker", title: "White Vs Brown", artist: "Eempey Slicker", youtubeId: "tn2sSZeIgFo" },
  { id: "slu26-not-kissing-a-ricky-t", title: "Not Kissing A**", artist: "Ricky T", youtubeId: "4FqbBCa5MEQ" },
  { id: "slu26-say-yes-teddyson-john", title: "Say Yes", artist: "Teddyson John", youtubeId: "C_3YWelOuFg" },
  { id: "slu26-fete-ah-opening-imran-nerdy", title: "Fete ah Opening", artist: "Imran Nerdy", youtubeId: "1PxbRfAAFrA" },
  { id: "slu26-self-defence-edwin-yearwood", title: "Self Defence", artist: "Edwin Yearwood", youtubeId: "xseWb3_gWAQ" },
  { id: "slu26-insane-sedale", title: "Insane", artist: "Sedale", youtubeId: "YhFKzUtsNI4" },
  { id: "slu26-getting-it-good-arthur-allain", title: "Getting It Good", artist: "Arthur Allain", youtubeId: "4y7bVtGlIc4" },
  { id: "slu26-my-type-teddyson-john", title: "My Type", artist: "Teddyson John", youtubeId: "k5ZfZZTmRwE" },
  { id: "slu26-comfort-me-arthur-allain", title: "Comfort Me", artist: "Arthur Allain", youtubeId: "oSDGzjsGNlk" },
  { id: "slu26-juicy-shemmy-j-dlo", title: "Juicy", artist: "Shemmy J & Dlo", youtubeId: "ys3Kjl_IWTU" },
  { id: "slu26-next-man-gyal-kb-official", title: "Next Man Gyal", artist: "KB Official", youtubeId: "GhxLuKX_mPE" },
  { id: "slu26-scammer-gyal-pt-3-kb-official-ft-esteblazin", title: "Scammer Gyal (Pt. 3)", artist: "KB Official ft. Esteblazin", youtubeId: "9ecc-C1V62g" },
  { id: "slu26-bumpa-down-edwin-x-rankin", title: "Bumpa Down", artist: "Edwin x Rankin", youtubeId: "vO7CzGVp3Lc" },
  { id: "slu26-say-my-name-motto", title: "Say My Name", artist: "Motto", youtubeId: "FWMuARmEXDc" },
  { id: "slu26-features-cooyah-x-rankin", title: "Features", artist: "Cooyah x Rankin", youtubeId: "LDDmGbT02-I" },
  { id: "slu26-show-me-kisha-kay", title: "Show Me", artist: "Kisha Kay", youtubeId: "F2uT1EKiGX8" },
  { id: "slu26-loud-mica", title: "Loud", artist: "Mica", youtubeId: "KIpWIAqPlqE" },
  { id: "slu26-bend-your-back-k-nton", title: "Bend Your Back", artist: "K'NTON", youtubeId: "cDbiqceDDsA" },
  { id: "slu26-sorry-i-not-in-it-samo-x-rankin", title: "Sorry I Not In It", artist: "Samo x Rankin", youtubeId: "4qZPJ0O0QsE" },
  { id: "slu26-tun-up-the-vibe-motto", title: "Tun Up The Vibe", artist: "Motto", youtubeId: "sk6mKz_26SA" },
  { id: "slu26-my-friend-edwin", title: "My Friend", artist: "Edwin", youtubeId: "Pef6tREAemo" },
  { id: "slu26-carnival-gozilay-rootsy", title: "Carnival", artist: "Gozilay & Rootsy", youtubeId: "RTCoaq-Xy1g" },
  { id: "slu26-muse-michael-robinson", title: "Muse", artist: "Michael Robinson", youtubeId: "VBKVZLhSdFA" },
  { id: "slu26-true-color-ricky-t", title: "True Color", artist: "Ricky T", youtubeId: "eeZv3sY-6Jc" },
  { id: "slu26-oku-jook-tallyboy-x-barbor-x-kala-x-rankin", title: "Oku Jook", artist: "Tallyboy x Barbor x Kala x Rankin", youtubeId: "_zOQSVbyGSg" },
  { id: "slu26-goodie-pack-danielle-du-bois", title: "Goodie Pack", artist: "Danielle Du Bois", youtubeId: "JLs5dIiSZfQ" },
  { id: "slu26-fetaholic-motto", title: "Fetaholic", artist: "Motto", youtubeId: "1r2wAY1vftg" },
  { id: "slu26-time-of-year-mnr", title: "Time Of Year", artist: "MNR", youtubeId: "s3Li1wmFaLg" },
  { id: "slu26-no-regret-k-nton", title: "No Regret", artist: "K'NTON", youtubeId: "Z89IlUHUCwE" },
  { id: "slu26-rampage-tuby758", title: "Rampage", artist: "Tuby758", youtubeId: "_fmiHGC3DSk" },
  { id: "slu26-ice-cold-esteblazin", title: "Ice Cold", artist: "Esteblazin", youtubeId: "SldNew69dUk" },
  { id: "slu26-pass-the-parcel-seebo", title: "Pass The Parcel", artist: "Seebo", youtubeId: "20vgnan1s1E" },
  { id: "slu26-no-permission-selecta-kris", title: "No Permission", artist: "Selecta Kris", youtubeId: "JgGXsYsJ2KA" },
  { id: "slu26-dont-waste-my-time-melody", title: "Don’t Waste My Time", artist: "Melody", youtubeId: "YbjdXmskYxU" },
  { id: "slu26-pillow-talk-la-pana", title: "Pillow Talk", artist: "La Pana", youtubeId: "bJgG8v2MkXY" },
  { id: "slu26-whine-like-so-mongster", title: "Whine Like So", artist: "Mongster", youtubeId: "FW4DFN8by_I" },
  { id: "slu26-grimy-kb-official-x-esteblazin", title: "Grimy", artist: "KB Official x Esteblazin", youtubeId: "xUxZJNOfvqE" },
  { id: "slu26-dopamine-seebo", title: "Dopamine", artist: "Seebo", youtubeId: "K8hPbB6IhRk" },
  { id: "slu26-no-comment-ambi", title: "No Comment", artist: "Ambi", youtubeId: "2gBQTWq47Uw" },
  { id: "slu26-rockstar-moment-seebo-x-nove", title: "Rockstar Moment", artist: "Seebo x Nove", youtubeId: "ycIm1UvftZ0" },
  { id: "slu26-in-front-of-me-shankle-fever", title: "In Front Of Me", artist: "Shankle Fever", youtubeId: "VZhBJytbmVg" },
  { id: "slu26-in-my-bed-shankle-fever", title: "In My Bed", artist: "Shankle Fever", youtubeId: "oKWVm-hZi9s" },
  { id: "slu26-what-you-have-blackboy", title: "What You Have", artist: "Blackboy", youtubeId: "q2l8gXj-rGU" },
];

export const venues: Venue[] = [
  {
    slug: 'motion-sounds-2026',
    name: 'Motion Sounds UK',
    kicker: 'Live party',
    voteSeconds: 30,
    demoNames: ['Soca Sorcerer', 'Dennery Dynamo', 'Rum Shop Rockstar'],
    songs: [...socaStarterPlaylist, ...stLucianSoca2026],
  },
  {
    slug: 'zandos',
    name: 'Zandos',
    kicker: 'Live party',
    voteSeconds: 30,
    demoNames: ['Gros Islet Groover', 'Castries Commander', 'Vieux Fort Viber'],
    songs: stLucianSoca2026,
  },
  {
    slug: 'shernells-cafe',
    name: "Shernell's Cafe",
    kicker: 'Cafe vibes',
    voteSeconds: 45,
    demoNames: ['Cocoa Tea Crew', 'Bake & Saltfish Boss', 'Sea Moss Sipper'],
    songs: stLucianSoca2026,
  },
];

export function getVenue(slug: string) {
  return venues.find(venue => venue.slug === slug);
}

export function playableSongs(venue: Venue) {
  return venue.songs.filter(song => song.youtubeId);
}
