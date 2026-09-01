# Real-time contract v0

Every envelope contains `{ type, eventId, messageId, serverTime, payload }`. Mutations also carry `requestId`; retries are idempotent.

## Audience to authority

- `player.join { displayName, sessionToken }`
- `player.resume { sessionToken }`
- `vote.submit { roundId, songId }`
- `request.submit { songId }`
- `heartbeat { lastSequence }`

## Authority to audience

- `state.snapshot { event, playback, voting, player, leaderboard, sequence }`
- `round.started`, `vote.updated`, `vote.confirmed`, `winner.reveal`
- `playback.nowPlaying`, `score.updated`, `leaderboard.updated`, `event.ended`

## Producer to authority

- `show.start`, `show.end`, `autopilot.pause`, `autopilot.resume`
- `playback.emergencySkip { reason }`
- `stage.setMode { mode }`, `sponsor.trigger { placementId }`, `sponsor.clear`

## Authority to Stage

- `stage.snapshot`, `voting.snapshot`, `countdown.sync`, `winner.reveal`
- `playback.command { action, youtubeVideoId, expectedPosition }`
- `sponsor.state`, `leaderboard.show`, `finale.show`

Stage replies with `playback.ack { commandId, state, position, errorCode? }`. The authority rejects votes after its own deadline regardless of client clock.
