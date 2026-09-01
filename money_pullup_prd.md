# MONEY PULLUP!
## Master Product Requirements Document
### Live Crowd-Controlled Music Experience

**Status:** Product definition / MVP build  
**Pilot Event:** Motion Sounds UK  
**Pilot Date:** September 12, 2026  
**Expected Pilot Crowd:** Approximately 100 people  
**MVP Capacity Target:** 300 concurrent audience participants per event  
**Scale Goal:** Architecture capable of evolving toward festival-size audiences and multiple simultaneous events  
**Reference Repository:** https://github.com/Domo-W/Between-Sets.git  
**Preferred Deployment:** Cloudflare

---

# 1. Executive Summary

**Money Pullup!** is an interactive live music platform that turns the crowd into an active part of the DJ experience.

Audience members scan a QR code displayed on the Main Stage, enter a name or generate a funny Caribbean-inspired nickname, and immediately join the event.

Throughout the event, Money Pullup! continuously presents groups of five songs. The crowd votes in real time for which song should play next.

The winning song is **binding**.

Money Pullup! then plays the winning song through the venue playback system.

While that song is playing, the next voting round begins so there is always another winner queued and the music does not stop.

Every song played during the event must come through Money Pullup!.

The system should operate primarily in **Autopilot Mode** once the producer starts the experience and should continue until an authorized producer ends the show.

Money Pullup! combines:

- Live music playback
- Crowd voting
- Song requests
- Real-time visualization
- Gamification
- Leaderboards
- Prizes
- Sponsor activation
- Event branding
- Live production controls
- Post-event playlists
- Event analytics

The experience must feel like part **concert**, part **Caribbean party**, part **game show**, and part **interactive music technology**.

It must not feel like a polling application.

---

# 2. Cultural Meaning of “Money Pullup!”

The name is rooted in Caribbean DJ and sound-system culture.

A **pull up** occurs when a song creates such a strong crowd reaction that the DJ restarts it from the beginning.

Traditionally, someone may approach the DJ, request a song, pay the DJ, and the DJ announces something similar to:

**“Money Pullup!”**

before restarting or playing the requested record.

Money Pullup! digitizes the spirit of that interaction.

Instead of one person controlling the DJ through money, the **crowd collectively earns the pullup through participation and voting**.

The product should maintain this cultural personality throughout its language, animation and design.

The product should feel Caribbean-born but internationally usable.

---

# 3. Core Product Promise

Money Pullup! answers one question repeatedly:

## WHAT DOES THE CROWD WANT TO HEAR NEXT?

The system should make answering that question entertaining.

The basic loop is:

**LISTEN → REQUEST → VOTE → WATCH THE BATTLE → WINNER REVEAL → PLAY → REPEAT**

The playlist should feel like it is being created live by the room.

---

# 4. Product Principles

## 4.1 Crowd Choice Is Real

The winning vote is binding.

The producer should not normally be able to secretly replace the winning song.

Audience trust depends on knowing that their vote actually controls the music.

Emergency skip controls may exist for technical, safety or content reasons, but emergency intervention must be logged.

---

## 4.2 No Dead Air

Money Pullup! must always be preparing the next song while another song is playing.

A voting round should normally happen during playback of the current song.

The next winner should already be queued before the current song ends.

---

## 4.3 Every Song Comes Through Money Pullup!

During an active Money Pullup! session, the system is the source of the playlist.

The DJ is operating the experience rather than independently choosing songs between Money Pullup! rounds.

---

## 4.4 Participation Must Be Frictionless

Target flow:

**Scan QR → Enter Name → Join → Vote**

No account should be required for audience members in the MVP.

---

## 4.5 Clean Music by Default

Money Pullup! events should operate as **Clean Only** by default.

Only songs approved as clean should become eligible for voting or playback.

---

## 4.6 Live Production Must Stay Simple

The Producer Dashboard should expose sophisticated functionality through simple controls.

A producer in a dark venue should not need to navigate complicated configuration menus during the show.

---

## 4.7 Sponsorship Is Product Infrastructure

Sponsor placement is not an advertisement bolted onto the product.

Sponsor inventory is a core commercial component of Money Pullup!.

---

# 5. Primary Product Surfaces

Money Pullup! has four major surfaces.

## A. Audience Mobile Experience

For event attendees.

Primary device:

- Smartphone portrait

---

## B. Main Stage Experience

Displayed on:

- LED wall
- Projector
- Television
- Venue display
- Laptop connected to audiovisual system

Primary target:

**16:9 / 1920×1080**

---

## C. Show Production Dashboard

Used by:

- Producer
- DJ
- Technical operator
- Sponsor manager
- Event administrator

Primary devices:

- Laptop
- Tablet

---

## D. Permanent Event Recap Page

Public post-event URL containing:

- Playlist
- Event branding
- Sponsors
- statistics/highlights
- sharing functionality

Example URL structure:

`moneypullup.app/events/motion-sounds-2026`

Actual domain should remain configurable until the production domain is finalized.

---

# 6. User Roles

The system must support multiple authenticated production users simultaneously.

## Platform Admin

Can:

- Manage organizations
- Manage all events
- Manage accounts
- Manage global settings
- Manage sponsor inventory
- View analytics
- Manage system-wide music catalog/template libraries

---

## Event Admin

Can:

- Create/edit event
- Invite production team
- Configure playlist
- Configure theme
- Configure sponsor packages
- Configure prizes
- Configure event settings
- View event analytics

---

## Show Producer

Can:

- Start event
- End event
- Pause/resume automation
- Trigger sponsor assets
- Change Main Stage state
- Emergency skip
- Manage live show flow

---

## DJ / Playback Operator

Can:

- View current song
- View next winning song
- Monitor playback
- Pause/resume playback where allowed
- Emergency skip
- Monitor technical playback status

Cannot alter vote outcome.

---

## Sponsor Manager

Can:

- Upload sponsor assets
- Assign placements
- Trigger approved sponsor assets
- Configure sponsor schedule
- Preview sponsor placements
- View sponsor analytics

Cannot control music playback.

---

## Analytics / Read Only

Can:

- Observe event
- See voting
- See analytics
- See production status

Cannot change show state.

---

# 7. Audience Join Journey

## Step 1 — QR Code

Main Stage displays event QR code.

QR points directly to the current event.

---

## Step 2 — Name

Audience user enters a display name.

Alternatively:

### “Give Me A Name”

Money Pullup! generates a playful Caribbean-inspired nickname.

Examples of tone:

- Soca Sorcerer
- Rum Shop Rockstar
- Dennery Dynamo
- Fete General
- Road March Rebel
- Carnival Commander

Nickname generation must use a curated safe word bank.

Avoid:

- insults
- racial terminology
- sexual language
- political references
- offensive stereotypes
- profanity

---

## Step 3 — Join

User enters the event immediately.

Generate:

- player_id
- event_id
- persistent browser/session token
- display_name

---

# 8. Session Recovery

If the player closes the browser and returns:

The system should attempt to restore:

- Identity
- Display name
- Score
- Current vote
- Leaderboard status
- Request history

A refresh should not create another player.

Server remains authoritative.

---

# 9. Minimum Audience Requirement

Minimum players for gameplay:

**2**

Until at least two players join:

Main Stage shows:

**WAITING FOR THE CREW**

and:

**Scan to join Money Pullup!**

Producer may prepare the event but Autopilot cannot begin.

Minimum participant value should be configurable later.

---

# 10. Event Music Catalog

Every event has its **own curated music catalog**.

For the MVP, each event catalog originates from a curated YouTube playlist.

The Event Admin provides a YouTube playlist.

Money Pullup! imports its song metadata.

Imported songs should include where available:

- title
- artist
- YouTube video ID
- thumbnail
- duration
- source playlist
- date added
- release date where known
- genre
- subgenre
- BPM
- energy
- era
- country/region
- clean status
- trending status
- new-release status
- producer priority
- tags

---

# 11. Clean Music Approval

YouTube metadata alone must not be treated as a reliable clean/explicit classifier.

Therefore every song requires a Money Pullup! eligibility status.

Suggested fields:

- CLEAN_APPROVED
- REVIEW_REQUIRED
- EXCLUDED

Only CLEAN_APPROVED songs are eligible for voting.

The Event Admin should be able to approve songs individually or import from a previously approved Money Pullup! library.

---

# 12. Caribbean Music Focus

Initial catalog focus includes:

- Soca
- Dennery Segment
- Dancehall
- Reggae
- Bouyon
- Zouk
- Kompa
- Afrobeats
- Afro-Caribbean crossover
- Caribbean pop
- Caribbean hip-hop
- Throwbacks
- Current hits
- Emerging records
- New releases

The architecture must not hard-code these genres.

Money Pullup! should eventually support any event/music market.

---

# 13. Song Request Search

Users should be able to request songs.

However, audience users should **not perform unrestricted YouTube searches during the MVP**.

They search the event's approved clean catalog.

Search should support:

- Song title
- Artist
- Alternate spelling
- Tags

---

# 14. Crowd Request Pool

When a user searches and requests a song, that song enters the event's **Crowd Request Pool**.

Duplicate requests should not create duplicate song records.

Instead maintain:

**request_count**

for the song.

This allows Money Pullup! to understand crowd demand.

---

# 15. Candidate Selection

Every voting round always contains:

**5 songs**

The five candidates should be selected randomly from eligible music.

However, random selection should prioritize songs the crowd has actively requested.

Recommended MVP algorithm:

1. Exclude songs already played.
2. Exclude songs removed/skipped.
3. Exclude songs not clean-approved.
4. Build eligible Request Pool.
5. Randomly select from requested eligible songs where enough exist.
6. Fill remaining positions randomly from the event catalog.
7. Guarantee five unique songs.

The selection must still feel random.

A requested song should increase its opportunity to appear but must not automatically win.

---

# 16. Future Weighted Random Engine

Design the selection engine so future weighting can incorporate:

- request count
- trending status
- new release status
- sponsor/promotional priority
- popularity
- producer promotion
- recent appearance in voting without winning
- round history

Do not implement unnecessary recommendation AI for MVP.

---

# 17. Repetition Rules

## Song Repetition

A song that has played cannot play again during that event.

Immediately mark it:

**PLAYED**

and remove it from eligibility.

---

## Artist Repetition

Do **not** artificially restrict repeated artists.

If the crowd wants three songs from the same artist during the night, Money Pullup! should allow it.

The crowd decides.

---

# 18. Voting Round

Each round:

1. System chooses five songs.
2. Voting opens.
3. 30-second timer begins.
4. Users see five song choices.
5. User selects one.
6. User can change their vote.
7. Previous vote is removed.
8. New vote becomes active.
9. Live totals update.
10. Voting locks at 0 seconds.
11. Winner is calculated.
12. Winner Reveal begins.
13. Winner becomes queued playback.
14. Song eventually begins.
15. Song is automatically marked PLAYED.
16. Another round begins.

---

# 19. Vote Rules

Each user has:

**ONE ACTIVE VOTE PER ROUND**

Database-level/server-level uniqueness must enforce:

`round_id + player_id`

Changing votes must UPDATE rather than create a second active vote.

Voting close time must be determined by server time.

Late votes must be rejected.

---

# 20. Live Vote Visibility

Audience users can see live totals.

Main Stage can also show live totals.

The crowd should feel the battle changing in real time.

---

# 21. Main Stage Word Cloud

During voting, song titles form a dynamic visual field.

More votes = larger/more prominent song title.

The leading song should visibly dominate.

The visualization should animate smoothly as votes change.

The word cloud should never identify who voted for which song.

---

# 22. Tie Handling

Pilot-safe MVP behavior:

If multiple songs tie when voting closes:

Randomly select one winner from the tied songs.

Main Stage may show:

**TOO CLOSE TO CALL…**

before revealing the randomly resolved winner.

Future version may offer a sudden-death round.

---

# 23. Binding Winner

The crowd winner is binding.

The Producer Dashboard should **not** contain a standard “choose another winner” control.

This protects the central promise of Money Pullup!.

---

# 24. Emergency Skip

There must be an emergency skip function.

Examples:

- YouTube video unavailable
- playback failure
- wrong content
- inappropriate content discovered
- technical problem
- event safety issue

When triggered:

1. Current winning song is marked SKIPPED.
2. Song is removed from the event queue.
3. Song becomes ineligible for the remainder of the event.
4. Reason is logged.
5. Money Pullup! immediately begins another voting round.
6. Main Stage displays a graceful transition rather than an error screen.

Emergency skip must not silently substitute another song.

---

# 25. Autopilot

After the producer starts Money Pullup!, the show should operate automatically.

Typical flow:

CURRENT SONG PLAYING  
↓  
NEXT VOTE OPENS  
↓  
30-SECOND CROWD BATTLE  
↓  
WINNER LOCKED  
↓  
WINNER REVEAL  
↓  
WINNER QUEUED  
↓  
CURRENT SONG ENDS  
↓  
QUEUED WINNER PLAYS  
↓  
NEXT ROUND  
↓  
REPEAT

Autopilot continues until an authorized producer stops it.

---

# 26. Dual State Architecture

Do not model the entire show as one simplistic linear state machine.

Money Pullup! has two synchronized state lanes.

## Playback State

Possible states:

- IDLE
- PLAYER_READY
- CUEING
- PLAYING
- PAUSED
- ENDING
- PLAYBACK_ERROR
- SKIPPED

## Voting State

Possible states:

- WAITING_FOR_PLAYERS
- READY
- SELECTING_CANDIDATES
- VOTING_OPEN
- VOTING_LOCKED
- WINNER_REVEAL
- WINNER_QUEUED
- WAITING_FOR_NEXT_ROUND

These states operate concurrently.

Example:

Playback:

**PLAYING Song A**

while Voting:

**VOTING_OPEN for Song B/C/D/E/F**

This architecture is required for continuous music.

---

# 27. Music Playback

Money Pullup! must actually play the winning song.

For MVP:

Use the official YouTube embedded/IFrame Player architecture on the dedicated Stage Playback client.

Do not:

- scrape YouTube audio
- download arbitrary YouTube content
- proxy extracted YouTube audio through Money Pullup!

The Stage machine becomes the venue playback device.

The audio output of that device connects to the venue sound system.

---

# 28. Playback Initialization

Browsers may require an initial user interaction before automated media playback.

Therefore the Producer/Stage setup experience should include an explicit:

## ENABLE SHOW AUDIO

control during soundcheck/setup.

Producer activates audio before opening the event.

Once playback is authorized, Autopilot controls subsequent tracks.

---

# 29. Playback Monitoring

Producer Dashboard should show:

- Current song
- Artist
- Duration
- Time elapsed
- Time remaining
- Player status
- Connection status
- Next queued winner
- Playback errors
- YouTube availability
- Volume status where available

---

# 30. Main Stage Experience

The Stage is entertainment.

It should never look like a spreadsheet displayed on a projector.

Visual tone:

**Caribbean nightlife × concert graphics × game show × modern music technology**

---

# 31. Main Stage Modes

The stage should support several visual modes.

## Lobby

Displays:

- Event branding
- QR code
- Join instructions
- Player count
- Prize
- Sponsor branding

---

## Now Playing

Displays:

- Song title
- Artist
- artwork/video presentation
- current leaderboard teaser
- prize reminder
- sponsor inventory

---

## Voting Battle

Displays:

- five songs
- live word cloud
- vote counts
- 30-second countdown
- leading song
- crowd participant count
- sponsor activation
- prize reminder

---

## Final Countdown

Last 5 seconds should become visually dramatic.

Possible effects:

- screen pulses
- oversized numerals
- accelerating motion
- crowd prompt
- sound effect where appropriate

---

## Winner Reveal

This should be a **cinematic moment**.

Sequence may include:

**VOTING LOCKED**

→ visual tension

→ top songs collapse or race

→ winner explosion/reveal

→ artwork/video expands

→ **MONEY PULLUP!**

→ winning song begins

Think sports arena/game-show reveal rather than ordinary poll result.

---

## Sponsor Takeover

Full-screen or near-full-screen sponsor creative.

---

## Leaderboard

Periodic leaderboard screen.

---

## Event Finale

Final event recap.

Show:

- Top players
- Prize winner if applicable
- Total songs
- Total votes
- Event playlist QR
- Sponsors
- Money Pullup! branding

---

# 32. Main Stage Themes

Events should support selectable visual themes.

A theme controls:

- background
- colors
- typography
- motion behavior
- card styles
- countdown style
- winner reveal
- word cloud style
- transition style

MVP should support a small set of excellent templates rather than unlimited customization.

Suggested launch themes:

### Sound System
Dark, Caribbean club/sound-system aesthetic.

### Carnival
Higher motion, festival energy.

### Neon
Contemporary nightlife.

### Cinema
Premium dramatic stage presentation.

Event branding can modify each theme.

---

# 33. Event Branding

Event Admin can configure:

- Event name
- Event logo
- Primary colors
- Secondary colors
- Background artwork
- Venue
- Date
- Custom event imagery
- Theme
- Sponsor assets

Money Pullup! identity should remain visible unless a future white-label package explicitly removes it.

---

# 34. Producer Dashboard

Primary navigation recommendation:

## LIVE
## MUSIC
## STAGE
## SPONSORS
## PLAYERS
## PRIZE
## ANALYTICS
## SETTINGS

The LIVE tab should contain everything needed during the show.

---

# 35. Live Producer View

Show simultaneously:

- current song
- playback status
- next winning song
- round countdown
- live vote results
- connected players
- leaderboard leaders
- sponsor currently on screen
- Autopilot status
- connection health

Primary controls:

- START SHOW
- END SHOW
- PAUSE AUTOPILOT
- RESUME AUTOPILOT
- EMERGENCY SKIP
- SHOW QR
- TRIGGER SPONSOR
- SHOW LEADERBOARD
- SHOW PRIZE

Avoid excessive buttons.

---

# 36. Multi-Producer Synchronization

Multiple producers can connect simultaneously.

All production dashboards must reflect current authoritative server state.

If Producer A triggers a sponsor, Producer B sees that change.

If Producer B pauses the show, Producer A sees PAUSED.

Production actions should record:

- operator
- timestamp
- action
- event
- relevant object

---

# 37. Gamification

Money Pullup! should include a leaderboard.

Suggested MVP scoring:

### Voting
+1 point for participating in a round

### Correct Vote
+3 additional points if final vote matches winning song

### Request Bonus
+2 points if a song the user requested appears in a voting round

### Pullup Bonus
+5 points if a song originally requested by the player ultimately wins

Exact scoring should be configurable later.

For the pilot, hard-coded/default scoring is acceptable.

---

# 38. Leaderboard

Players should see:

- Their score
- Their rank
- Top players

Main Stage can periodically reveal:

**TOP PULLERS**

or equivalent branded leaderboard language.

Do not show sensitive information.

Only display chosen player names/nicknames.

---

# 39. Prize System

The Show Producer can configure:

- Prize title
- Prize description
- Sponsor
- Prize artwork
- Number of winners
- Eligibility rules

Example:

**TONIGHT'S TOP PLAYER WINS:**
Two tickets to [Event]

---

# 40. Prize Promotion

The prize should be repeatedly surfaced throughout the experience.

Places include:

- Lobby
- Mobile home screen
- Before rounds
- Leaderboard
- Main Stage interstitial
- Winner reveal transitions
- Event finale

Prize messaging should encourage continued voting.

---

# 41. Prize Winner

MVP default:

Highest leaderboard score at event end wins.

If tied:

Producer may run a tie breaker or system randomly selects from tied eligible players.

Winner must be recorded in event history.

---

# 42. Sponsor Platform

Money Pullup! should treat the Main Stage as programmable sponsor inventory.

Sponsor system must support:

- logos
- static artwork
- animated assets
- short video
- text
- sponsor URL
- light/dark logo variants
- campaign dates
- event assignment
- priority
- exclusivity
- placements
- schedules

---

# 43. Sponsor Placement Zones

## Persistent Corner Bug

Top-left  
Top-right  
Bottom-left  
Bottom-right

---

## Sponsor Rail

Rotating collection of sponsor logos.

---

## Lobby Sponsor

Displayed during QR/join state.

---

## Round Sponsor

Example:

**THIS PULLUP IS POWERED BY [BRAND]**

---

## Countdown Sponsor

Small sponsor integration during voting.

---

## Winner Reveal Sponsor

Example:

**THE WINNING PULLUP PRESENTED BY [BRAND]**

---

## Now Playing Sponsor

Subtle placement during playback.

---

## Leaderboard Sponsor

Example:

**TOP PULLERS PRESENTED BY [BRAND]**

---

## Prize Sponsor

Example:

**TONIGHT'S PRIZE COURTESY OF [BRAND]**

---

## Full-Screen Takeover

Static artwork, animation or video.

---

## Finale Sponsor

Displayed with end-of-night recap.

---

## Permanent Playlist Sponsor

Brand appears on the permanent event playlist page.

---

# 44. Phone Sponsorship

Sponsors may optionally appear on audience phones.

Producer/Event Admin should control phone branding separately from Main Stage branding.

Possible inventory:

- Header logo
- Voting card sponsorship
- Round sponsor
- Prize sponsor
- Results sponsor
- Playlist sponsor
- Small banner placement

Phone sponsorship must never make voting difficult.

---

# 45. Sponsor Safe Zones

Main Stage must use predefined sponsor-safe zones.

Sponsors must not cover:

- countdown
- QR code
- winning song
- vote options
- required YouTube player area
- important leaderboard information

Uploads should automatically:

- preserve aspect ratio
- scale down
- respect safe margins
- prevent overflow

---

# 46. Sponsor Preview

Workflow:

SELECT SPONSOR  
→ SELECT PLACEMENT  
→ PREVIEW  
→ PUSH LIVE

Dashboard should provide a miniature 16:9 Stage preview.

Phone placements should provide a mobile preview.

---

# 47. Sponsor Presets

Producer can configure sponsor campaigns before the event.

Example:

## Campaign: Brand A

Lobby: ON  
Corner Bug: ON  
Voting: Every 3 rounds  
Winner Reveal: OFF  
Takeover: Every 15 minutes  
Phone: ON  
Recap Page: ON

During the show, one control can activate the preset.

---

# 48. Sponsor Rotation

Support:

- Fixed
- Alternating
- Weighted rotation
- Scheduled
- Every N rounds
- Every N minutes
- Game-state triggered
- Manual trigger

---

# 49. Sponsor Exclusivity

Sponsor configuration must support:

- Category exclusivity
- Event exclusivity
- Placement exclusivity
- Competitive conflicts

Example:

If telecommunications sponsor A has category exclusivity:

Sponsor B categorized as telecommunications cannot be assigned to that event.

---

# 50. Recommended Sponsor Packages

Do not hard-code pricing.

The product should support packaging such as:

## Tier 1 — Supporting Sponsor

Suggested inventory:

- Sponsor rail
- Finale
- Permanent playlist page
- limited phone placement

---

## Tier 2 — Round Sponsor

Includes Supporting inventory plus:

- Sponsored voting rounds
- Countdown branding
- “This Pullup Powered By…” messaging

---

## Tier 3 — Featured Sponsor

Includes:

- Premium Main Stage placements
- Winner Reveal sponsorship
- Full-screen artwork/video takeovers
- Leaderboard sponsorship
- Phone integration

---

## Tier 4 — Presenting Sponsor

Highest event-level package.

Possible inventory:

**Money Pullup! presented by [Brand]**

Includes:

- Lobby
- Persistent stage presence
- Round inventory
- Winner reveal
- Leaderboard
- Prize
- Phone
- Finale
- Permanent playlist
- priority takeover frequency

---

## Category Exclusivity Add-On

Any tier may optionally purchase exclusivity within a business category.

Examples:

- Telecom
- Beverage
- Bank
- Automotive
- Airline

---

# 51. Sponsor Analytics

Money Pullup! must log every sponsor display.

Record:

- sponsor
- event
- asset
- placement
- started_at
- ended_at
- duration
- round
- surface
- trigger
- operator
- estimated audience state

For mobile placements, actual render/view events can be counted.

For Main Stage placements, call the metric:

**Screen Placements / Screen Exposure**

Do not falsely describe a stage display as an individually verified human impression.

Post-event report can contain:

- total placements
- screen time
- rounds sponsored
- takeovers
- mobile views
- playlist page views
- estimated event reach
- prize attribution

---

# 52. Main Stage Sponsor Asset Types

MVP architecture must support:

- PNG
- JPG
- WebP
- SVG
- GIF where appropriate
- MP4/WebM short sponsor video
- simple HTML/CSS animated treatments

Avoid allowing arbitrary sponsor JavaScript.

---

# 53. Post-Event Playlist

Every song actually played is recorded in order.

When event ends, Money Pullup! automatically creates a permanent public event page.

Example:

`moneypullup.app/events/motion-sounds-2026`

This URL should remain permanently accessible unless Event Admin removes the event.

---

# 54. Event Recap Page

Include:

- Event title
- Event logo/artwork
- Date
- Venue/location
- Full playlist in play order
- Song title
- Artist
- YouTube link/player where permitted
- Total votes
- Total participants
- Top songs
- Leaderboard winner
- Prize
- Sponsor branding
- Share controls
- Money Pullup! branding

---

# 55. Playlist Sharing

Page should generate share-friendly metadata.

Future support:

- Spotify export
- Apple Music export
- YouTube Music playlist
- social cards
- personalized recap

Not required for pilot.

Every attendee receives the same event playlist in MVP.

---

# 56. Event Analytics

Producer should eventually see:

- Total unique participants
- Peak concurrent participants
- Total votes
- Votes per round
- Participation rate
- Total song searches
- Total song requests
- Most requested song
- Most requested artist
- Winning songs
- Closest vote
- Biggest landslide
- Number of rounds
- Songs played
- Emergency skips
- Average votes per player
- Leaderboard distribution
- Sponsor metrics
- Playlist page traffic

---

# 57. Music Analytics

Track:

- candidate appearances
- votes received
- request count
- wins
- losses
- play count
- event performance
- genre performance
- artist performance

This dataset can eventually become valuable for:

- promoters
- labels
- artists
- sponsors
- DJs
- cultural events

---

# 58. Commercial Architecture

Money Pullup! should be capable of supporting multiple business models.

## SaaS

DJs/promoters subscribe to use the platform.

## Per-Event Licensing

Promoter purchases access for one event.

## Managed Event

Money Pullup! team operates the experience.

## Sponsorship-Funded Events

Sponsor underwrites the experience.

## Enterprise/Festival

Large organization runs multiple stages/events.

Do not implement billing for pilot unless needed.

Structure organizations/events so billing can be added later.

---

# 59. Multi-Event Architecture

Money Pullup! must support several events simultaneously.

Each live event should operate as its own isolated real-time room.

Data from Event A must never leak into Event B.

Each event has:

- Event ID
- Unique URL
- QR
- Live room
- participants
- catalog
- sponsors
- state
- voting
- playback
- analytics

---

# 60. Recommended Cloud Architecture

## Cloudflare Workers

Use for:

- API
- authentication validation
- routing
- event management
- YouTube integration endpoints
- public event pages

---

## Cloudflare Durable Objects

Recommended:

**One live Durable Object per active event.**

The Event Durable Object is authoritative for:

- connected users
- current round
- votes
- vote timer
- current winner
- playback state
- queued song
- leaderboard state
- producer actions
- sponsor live state
- Autopilot state

This maps naturally to a multiplayer room.

---

## WebSockets

Audience, Main Stage and production dashboards connect to the Event Durable Object.

Use WebSocket hibernation where appropriate.

---

## D1

Use persistent relational storage for:

- users
- organizations
- events
- event configuration
- song catalog
- event songs
- sponsor configuration
- final vote history
- played history
- leaderboards
- analytics
- permanent recap pages

---

## R2

Use for owned uploaded assets:

- sponsor artwork
- event artwork
- logos
- theme assets
- approved sponsor videos

Do not store copied YouTube media.

---

# 61. Reference Repository Reuse

Before coding, inspect the entire Between Sets repository.

Particularly evaluate reuse of:

### Frontend
- Stage layouts
- phone shell
- dashboard
- visual styling
- screen transitions
- crowd visualizations
- responsive behavior
- QR joining
- live network adapters

### Backend
- WebSocket patterns
- participant tracking
- session persistence concepts
- session registry
- show machine
- sanitization
- tests
- room concepts

### Playback
- AudioEngine architecture
- playback state callbacks
- play/pause state handling
- stage-to-backend playback acknowledgement concepts

---

# 62. Replace Between Sets-Specific Functionality

Do not retain architecture solely because it existed in the hackathon.

Remove/replace where necessary:

- Suno generation
- Anthropic generation
- genre tug-of-war logic
- AI song generation pipeline
- locally generated song storage

Replace with:

- YouTube catalog
- voting
- request pool
- leaderboard
- sponsor system
- event playlists
- Cloudflare event rooms

---

# 63. Authentication

Audience:

No account.

Production:

Authenticated account required.

MVP production authentication should support:

- email login
- secure session
- role assignment
- event-level permissions

RBAC must be enforced on the server.

Never rely on hiding Producer Dashboard buttons as security.

---

# 64. Security

Include:

- server-authoritative vote closing
- one vote per player per round
- rate limiting
- sanitized display names
- sanitized song search
- CSRF protection where applicable
- authenticated producer actions
- role authorization
- signed/secure asset uploads
- event isolation
- abuse monitoring
- reconnect validation
- producer action log

---

# 65. Anti-Vote Abuse

MVP protections:

- persistent anonymous player session
- one active vote per round
- rate limits
- server-side session validation
- duplicate WebSocket protection
- suspicious request throttling

Do not aggressively block people sharing venue Wi-Fi based only on IP address.

Many legitimate players will share one public IP.

---

# 66. Connectivity Failure

Live events have unreliable Wi-Fi.

Design for this.

Audience client should:

- show reconnecting state
- automatically reconnect
- restore session
- restore current vote
- restore score
- resynchronize clock

Main Stage must:

- reconnect automatically
- recover current playback/voting state

Producer Dashboard must:

- clearly show connection health
- reconnect safely
- never accidentally restart the event

---

# 67. Stage Failure Recovery

If Main Stage refreshes:

It should retrieve authoritative event state and recover:

- current song
- playback position where possible
- next queued song
- current voting round
- timer
- sponsor state
- leaderboard

---

# 68. YouTube Failure Handling

Potential failures:

- video removed
- embedding disabled
- geographic restriction
- network failure
- playback error

If winning video cannot play:

1. Detect playback error.
2. Mark song unavailable/skipped.
3. Log error.
4. Remove it from current event.
5. Trigger replacement voting round.
6. Keep Main Stage visually graceful.

Where possible, eligibility sync should detect unavailable videos before an event.

---

# 69. Main Stage Visual Performance

Stage graphics should target smooth playback on ordinary modern venue laptops.

Avoid:

- unnecessarily heavy 3D
- unbounded particle systems
- huge DOM word clouds
- massive sponsor files

Animations should degrade gracefully.

---

# 70. Producer Soundcheck Mode

Before audience entry, provide:

## SHOW CHECK

Functions:

- Test Main Stage
- Test audio
- Test YouTube playback
- Test WebSocket
- Test QR
- Test phone join
- Test sponsor asset
- Test winner reveal
- Test emergency skip
- Reset test data

Soundcheck data must not pollute real event analytics.

---

# 71. Pilot: Motion Sounds UK — September 12, 2026

The first production test is:

**Motion Sounds UK**

Expected crowd:

**~100 people**

This event should be treated as the first real-world acceptance test.

---

# 72. Pilot Critical Requirements — P0

The September 12 pilot must prioritize reliability.

P0:

1. Create event
2. Import curated clean YouTube playlist
3. QR joining
4. Player name
5. Funny Caribbean name generator
6. Session recovery
7. Minimum two players
8. Five random candidates
9. Song search/request
10. 30-second voting
11. Live vote totals
12. Word cloud
13. Binding winner
14. YouTube playback
15. Automatic played marking
16. No song repeats
17. Autopilot
18. Emergency skip
19. Immediate replacement round
20. Main Stage
21. Producer Dashboard
22. At least basic sponsor placements
23. Prize display
24. Leaderboard
25. Event history
26. Permanent final playlist
27. End Show
28. Connection recovery
29. Test mode
30. Deployment

Reliability outranks secondary visual polish for pilot.

---

# 73. MVP 1.0 Requirements — P1

After pilot stability:

- Multiple producers
- Full RBAC
- Sponsor videos
- Advanced sponsor scheduling
- Sponsor exclusivity rules
- Sponsor reporting
- Multiple Stage themes
- Advanced event branding
- Detailed analytics
- stronger playlist sharing
- sponsor phone editor
- production audit log
- reusable event templates

---

# 74. Future — P2

Potential later features:

- Spotify export
- Apple Music export
- YouTube Music export
- Personalized player recap
- Native mobile apps
- Paid pullup mechanics if culturally/commercially appropriate
- Prize redemption
- sponsor self-service portal
- festival multi-stage dashboard
- label promotional campaigns
- artist dashboards
- advanced discovery algorithms
- AI-assisted playlist curation
- additional games

---

# 75. Additional Future Game Modes

Architecture should permit:

- Song vs Song
- Artist vs Artist
- Throwback Pullup
- New Music Pullup
- Guess The Song
- Finish The Lyric
- Genre Battle
- Road March Battle
- Crowd Wildcard
- DJ Challenge

Do not build these for pilot.

---

# 76. Core Data Model

## Organization

- id
- name
- created_at

## User

- id
- email
- name
- created_at

## OrganizationUser

- organization_id
- user_id
- role

---

## Event

- id
- organization_id
- name
- slug
- date
- venue
- status
- theme_id
- minimum_players
- vote_duration_seconds
- autopilot_enabled
- clean_only
- youtube_playlist_id
- prize_id
- started_at
- ended_at
- created_at

---

## EventOperator

- event_id
- user_id
- role

---

## Player

- id
- event_id
- session_token
- display_name
- generated_name
- score
- joined_at
- last_seen_at

---

## Song

- id
- youtube_video_id
- title
- artist
- artwork_url
- duration
- genre
- subgenre
- bpm
- release_date
- clean_status
- metadata
- created_at

---

## EventSong

- event_id
- song_id
- eligible
- status
- request_count
- played_at
- play_order
- skip_reason

Status examples:

- ELIGIBLE
- CANDIDATE
- QUEUED
- PLAYING
- PLAYED
- SKIPPED
- UNAVAILABLE

---

## SongRequest

- id
- event_id
- player_id
- song_id
- created_at

---

## VotingRound

- id
- event_id
- round_number
- status
- started_at
- voting_ends_at
- winning_song_id
- resolved_at

---

## RoundSong

- round_id
- song_id
- display_order

---

## Vote

- round_id
- player_id
- song_id
- created_at
- updated_at

Unique:

`round_id + player_id`

---

## ScoreEvent

- id
- event_id
- player_id
- type
- points
- round_id
- created_at

---

## Prize

- id
- event_id
- title
- description
- artwork_url
- sponsor_id
- winner_count

---

## Sponsor

- id
- organization_id
- name
- category
- website_url
- active

---

## SponsorAsset

- id
- sponsor_id
- type
- asset_url
- aspect_ratio
- duration
- metadata

---

## EventSponsor

- id
- event_id
- sponsor_id
- tier
- priority
- exclusive_category
- active

---

## SponsorPlacement

- id
- event_sponsor_id
- placement_type
- surface
- game_state
- schedule
- duration
- rotation_weight
- enabled

---

## SponsorDisplayEvent

- id
- event_id
- sponsor_id
- asset_id
- placement
- surface
- round_id
- started_at
- ended_at
- operator_id
- trigger_type

---

## PlaybackEvent

- id
- event_id
- song_id
- status
- started_at
- ended_at
- error_code
- skip_reason

---

## ProducerAction

- id
- event_id
- user_id
- action_type
- payload
- created_at

---

# 77. Real-Time Message Categories

Suggested WebSocket events include:

## Audience → Server

- player_join
- player_resume
- vote_submit
- song_search
- song_request
- heartbeat

## Server → Audience

- event_state
- round_started
- vote_update
- vote_confirmed
- winner_reveal
- now_playing
- score_update
- leaderboard_update
- prize_message
- event_ended
- reconnect_state

## Producer → Server

- show_start
- show_end
- autopilot_pause
- autopilot_resume
- emergency_skip
- stage_mode
- sponsor_trigger
- sponsor_clear
- leaderboard_trigger

## Server → Stage

- stage_state
- voting_snapshot
- word_cloud
- countdown_sync
- winner
- playback_command
- sponsor_state
- leaderboard
- prize
- finale

Stage should acknowledge playback state back to server.

---

# 78. Acceptance Criteria: Voting

A round passes acceptance when:

- five unique eligible songs appear
- timer is 30 seconds
- user can vote
- vote updates in real time
- user can change vote
- only latest vote counts
- votes close at server deadline
- totals match authoritative backend
- winner is automatically calculated
- winner cannot be normally overridden
- winner is queued for playback

---

# 79. Acceptance Criteria: Playback

Playback passes when:

- winning YouTube song automatically loads
- venue device plays audio
- playback state is visible to producer
- song is marked played when playback begins
- song cannot be selected again
- next voting round can run while song plays
- playback failure triggers recovery
- no silent dead state occurs

---

# 80. Acceptance Criteria: Sponsorship

Sponsor system passes when:

- sponsor can be created
- logo can be uploaded
- artwork can be uploaded
- sponsor can be assigned to event
- predefined placement can be selected
- placement can be previewed
- sponsor can be triggered live
- stage updates without refresh
- sponsor cannot cover protected UI
- display event is logged
- sponsor can be cleared instantly

---

# 81. Acceptance Criteria: Leaderboard

Leaderboard passes when:

- participation creates score
- winning votes create bonus score
- request bonuses work
- user sees their rank
- top users update live
- Stage can display leaderboard
- final ranking is saved

---

# 82. Acceptance Criteria: Event Ending

When producer presses END SHOW:

1. Autopilot stops.
2. No new round begins.
3. Current playback behavior follows configured finale rule.
4. Final leaderboard locks.
5. Prize winner is calculated.
6. Event becomes ENDED.
7. Played song order is persisted.
8. Permanent recap URL is generated/published.
9. Main Stage displays finale.
10. Playlist QR appears.
11. Sponsor finale inventory displays.
12. Audience phones move to recap.

---

# 83. UX Language

Money Pullup! should develop its own vocabulary.

Potential examples:

Instead of:

“Vote”

Use:

**PULL FOR IT**

Instead of:

“Winner”

Use:

**THE PULLUP**

Instead of:

“Leaderboard”

Use:

**TOP PULLERS**

Instead of:

“Choose next song”

Use:

**WHAT WE PULLING UP NEXT?**

Use Caribbean personality without making the interface confusing.

Core actions must still remain understandable internationally.

---

# 84. Visual Identity Requirement

Do not simply rename Between Sets.

Borrow effective visual and interaction concepts, but Money Pullup! needs its own identity.

Desired emotional response:

**“This feels like something happening at the concert.”**

not:

**“Someone put a poll on the screen.”**

---

# 85. Performance Targets

Pilot:

- 100 expected audience members
- 300 supported concurrent participants

Architecture should not require fundamental redesign to progress toward:

- 1,000
- 5,000
- festival-scale participation

Load testing must simulate at least 300 audience clients before pilot.

Test:

- join storm
- simultaneous voting
- last-second vote changes
- reconnects
- sponsor trigger
- winner calculation
- producer actions

---

# 86. Monitoring

Production system should expose:

- active event count
- connected WebSockets
- event connection count
- vote latency
- playback errors
- YouTube errors
- server errors
- reconnect rate
- producer action errors

Pilot should have an obvious health indicator.

---

# 87. Development Instruction to Coding Agent

Before implementing:

1. Inspect the complete Between Sets repository.
2. Document reusable architecture.
3. Document code that should be removed.
4. Map existing state-machine concepts to Money Pullup!.
5. Map existing stage/phone/dashboard components to new surfaces.
6. Propose Cloudflare migration structure.
7. Produce database schema.
8. Produce real-time message contract.
9. Produce dual-state show architecture.
10. Produce YouTube playback strategy.
11. Produce pilot build plan.
12. Identify any technical blocker that could prevent September 12 usage.

Then begin implementation.

Do not spend the pilot window rebuilding components that already work unless they prevent the Money Pullup! architecture.

---

# 88. Definition of Success

Money Pullup! succeeds when a person at Motion Sounds UK can:

Scan a QR code.

Give themselves a name.

Request a song.

Vote.

Watch hundreds of people influence the same battle.

See their choice grow on the Main Stage.

Watch a cinematic countdown.

Hear:

**MONEY PULLUP!**

and then actually hear the song the crowd selected come through the sound system.

While that song plays, they are already deciding what comes next.

At the end of the night, they scan one final QR code and receive the exact playlist that **the room created together**.

That is the product.