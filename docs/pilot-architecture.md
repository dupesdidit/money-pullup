# Money Pullup pilot architecture

## Repository assessment

The supplied `dupesdidit/money-pullup` repository had no commits or branches on 2026-09-01. There was no Between Sets source to inventory, reuse, or remove. This build therefore starts from a Cloudflare-compatible React/Vinext shell while preserving the PRD as the source of truth.

## Pilot surfaces

- `/join/:slug`: phone-first join, safe nickname, voting, requests, score, and leaderboard.
- `/stage/:slug`: 16:9 battle, countdown, playback context, QR, prize, and sponsor-safe zones.
- `/producer/:slug`: concurrent playback/voting lanes, show controls, health, players, and leaderboard.
- `/events/:slug`: permanent playlist and event recap (next implementation slice).

## Dual-state show model

Playback and voting are independent lanes coordinated by one event authority. `PLAYING` can coexist with `VOTING_OPEN`; the winner moves to `QUEUED` before the current song ends. A producer can pause orchestration without destroying either lane. Emergency skip logs a reason and opens a fresh round; it never silently substitutes a different winner.

## Cloudflare migration structure

- Worker/Vinext: routes, validation, catalog search, recap pages.
- Durable Object `EventRoom`: authoritative timers, vote uniqueness, WebSocket broadcast, winner calculation, playback commands, reconnect snapshots.
- D1: organizations, events, players, catalog, requests, rounds, votes, scores, actions, and playback history.
- R2: sponsor/event artwork when uploads land; YouTube audio is never stored or proxied.

## YouTube playback

Only the Stage client instantiates the official IFrame API. A producer performs one `ENABLE SHOW AUDIO` gesture during soundcheck. The Stage acknowledges ready, cued, playing, ended, and error states. Player errors mark a video unavailable and start replacement voting.

## Pilot blockers

- Playlist import needs a YouTube Data API key and quota plan.
- Venue licensing, clean-edit review, embed availability, and regional restrictions remain operational responsibilities.
- The authoritative WebSocket Durable Object and authenticated producer roles must be completed before live use.
- Test venue Wi-Fi, wired Stage connectivity, audio routing, autoplay initialization, and a fallback connection before show day.
