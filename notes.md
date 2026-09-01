# Money Pullup! — Project Notes

Last updated: September 1, 2026

## Current status

Money Pullup has a deployed, clickable pilot prototype covering the three primary live-event surfaces:

- Audience mobile experience
- Main Stage display
- Producer dashboard

Live private deployment: https://money-pullup.dupesdidit.chatgpt.site

GitHub: https://github.com/dupesdidit/money-pullup

Current branch: `main`

Latest commit: `0b36836` — Fix launch navigation and game entry

The interface and local interactions are functional. The Main Stage now randomly selects from seeded playable tracks on load and requests unmuted official YouTube IFrame playback by default, with an audio control fallback for browsers that block autoplay. The shared real-time game authority, persistent live event state, playlist import, and producer authentication are not implemented yet. The current experience should be treated as an interactive product prototype, not a production-ready live-show system.

## Working routes

- `/` — Product launch screen and surface selector
- `/join/motion-sounds-2026` — Audience join and voting experience
- `/stage/motion-sounds-2026` — Main Stage crowd battle
- `/producer/motion-sounds-2026` — Producer show control

## What currently works

### Launch experience

- Audience, Main Stage, and Producer cards navigate correctly.
- Navigation uses native links to avoid the client-router issue found in the first deployment.
- Responsive Caribbean nightlife/concert visual system is established.

### Audience

- Enter a display name.
- Generate a name from the safe Caribbean-inspired nickname list.
- Join the demo game.
- View five voting candidates.
- Select a song and change the active vote.
- See vote confirmation and updated demo totals.
- Search the approved demo catalog.
- Add a demo song request.
- View score, rank, and Top Pullers.

### Main Stage

- Live battle layout with five songs.
- Vote-weighted word-cloud treatment.
- Round countdown presentation.
- Current-song context.
- Crowd count, prize, join QR placeholder, and sponsor placement.
- Responsive 16:9 venue-oriented layout.

### Producer

- Concurrent playback and voting lanes are represented.
- Pause and resume Autopilot locally.
- Show QR, Emergency Skip, and End Show controls provide local status feedback.
- Playback progress, queued winner, vote totals, player statistics, leaderboard, and pilot health are displayed.

### Architecture and data

- Cloudflare-compatible Vinext/React application scaffold.
- D1 is declared as the structured persistence layer.
- Drizzle schema and initial SQL migration are generated.
- Database uniqueness enforces one vote per player per round.
- Event/song uniqueness prevents duplicate event catalog records.
- Core tables cover organizations, users, events, players, songs, event songs, requests, rounds, candidates, votes, scores, and producer actions.
- Initial real-time message contract is documented in `docs/realtime-contract.md`.
- Pilot architecture and known blockers are documented in `docs/pilot-architecture.md`.

## Currently simulated

The following values and actions are currently browser-side demo behavior:

- Player count and connected-player status
- Vote totals and the round timer
- Player score and rank
- Current and queued songs
- Autopilot state
- Playback progress
- Producer health indicators
- Requests and leaderboard results
- Sponsor and prize data

Refreshing the page resets audience and producer demo state. Different devices do not yet share the same game state.

## Not implemented yet

### P0 live-event engine

- Event-scoped Cloudflare Durable Object
- WebSocket connections and broadcasts
- Authoritative server clock and 30-second voting deadline
- Persistent player sessions and reconnect recovery
- Server-side vote replacement and late-vote rejection
- Five-candidate selection using clean eligibility and crowd request weighting
- Binding winner calculation and random tie resolution
- Automatic scoring and live leaderboard updates
- Dual-lane Autopilot orchestration
- Emergency Skip reason capture and replacement-round flow
- Event history and permanent recap playlist

### Music playback

- YouTube playlist import
- YouTube Data API credentials and quota handling
- Clean-song review and approval workflow
- Full playlist-backed YouTube IFrame playback (the Stage demo player is now wired for one seeded track)
- `ENABLE SHOW AUDIO` initialization for the demo Stage player
- Stage playback acknowledgement and position recovery
- Unavailable, restricted, or embed-disabled video handling

### Production operations

- Producer authentication
- Role-based access control
- Event creation and configuration
- Music catalog administration
- Sponsor asset upload and scheduling
- Prize configuration and winner locking
- Show Check/soundcheck workflow
- Production audit log UI
- Monitoring and alerting
- 300-client load testing

## Immediate priorities

1. Implement the event authority as one Durable Object per event.
2. Connect Audience, Stage, and Producer through one WebSocket protocol.
3. Persist events, players, catalog, rounds, votes, and scores in D1.
4. Seed a real Motion Sounds UK event and approved clean catalog.
5. Add the official YouTube IFrame Player to the Stage route.
6. Implement server-authoritative round locking, winner calculation, and scoring.
7. Add reconnect snapshots and Stage refresh recovery.
8. Build Show Check and test the complete venue audio path.
9. Load-test join, vote, reconnect, and last-second vote changes with 300 clients.
10. Build End Show, final leaderboard, and the permanent playlist recap page.

## Known risks and blockers

- A YouTube Data API key and quota plan are required for playlist import.
- Every pilot song needs manual clean-edit and embed-availability review.
- YouTube geographic restrictions or disabled embeds can still affect playback.
- Venue music licensing remains an operational responsibility.
- Stage connectivity and audio should use a wired connection where possible.
- Venue soundcheck must confirm browser autoplay initialization and audio routing.
- A fallback internet connection and graceful playback failure procedure are required.
- The deployed prototype is private and may require an authorized Sites sign-in.

## Validation completed

- Production build succeeds.
- D1 migration generation succeeds.
- Live Audience launch link tested.
- Live nickname generation tested.
- Live Join the Pullup action tested.
- Live Famalay vote and confirmation tested.
- Main Stage launch link tested locally.
- Producer launch link tested locally.
- Navigation fix deployed and pushed to GitHub.

## Development commands

The project requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
npm run build
npm run db:generate
```

## Update policy for this file

Update this file whenever any of the following changes:

- A feature moves from simulated to server-backed.
- A P0 capability is completed.
- A new production blocker is discovered or resolved.
- Deployment URLs or access rules change.
- The pilot event configuration changes.
- A significant test or live-event rehearsal is completed.
- The immediate priority order changes.

Keep `Current status`, `Currently simulated`, `Not implemented yet`, `Immediate priorities`, and `Known risks and blockers` accurate. Do not mark a feature complete based only on a visual mockup.
