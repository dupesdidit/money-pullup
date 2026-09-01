CREATE TABLE `event_songs` (
	`event_id` text NOT NULL,
	`song_id` text NOT NULL,
	`status` text DEFAULT 'ELIGIBLE' NOT NULL,
	`request_count` integer DEFAULT 0 NOT NULL,
	`played_at` integer,
	`play_order` integer,
	`skip_reason` text,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_event_songs` ON `event_songs` (`event_id`,`song_id`);--> statement-breakpoint
CREATE INDEX `idx_event_songs_eligibility` ON `event_songs` (`event_id`,`status`);--> statement-breakpoint
CREATE TABLE `events` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`venue` text,
	`event_date` integer,
	`status` text DEFAULT 'DRAFT' NOT NULL,
	`minimum_players` integer DEFAULT 2 NOT NULL,
	`vote_duration_seconds` integer DEFAULT 30 NOT NULL,
	`autopilot_enabled` integer DEFAULT false NOT NULL,
	`clean_only` integer DEFAULT true NOT NULL,
	`started_at` integer,
	`ended_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `events_slug_unique` ON `events` (`slug`);--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`session_token_hash` text NOT NULL,
	`display_name` text NOT NULL,
	`generated_name` integer DEFAULT false NOT NULL,
	`score` integer DEFAULT 0 NOT NULL,
	`joined_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_players_event_session` ON `players` (`event_id`,`session_token_hash`);--> statement-breakpoint
CREATE INDEX `idx_players_event_score` ON `players` (`event_id`,`score`);--> statement-breakpoint
CREATE TABLE `producer_actions` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`user_id` text,
	`action_type` text NOT NULL,
	`payload` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_producer_actions_event` ON `producer_actions` (`event_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `round_songs` (
	`round_id` text NOT NULL,
	`song_id` text NOT NULL,
	`display_order` integer NOT NULL,
	FOREIGN KEY (`round_id`) REFERENCES `voting_rounds`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_round_songs` ON `round_songs` (`round_id`,`song_id`);--> statement-breakpoint
CREATE TABLE `score_events` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`player_id` text NOT NULL,
	`round_id` text,
	`type` text NOT NULL,
	`points` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`round_id`) REFERENCES `voting_rounds`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_score_events_player` ON `score_events` (`event_id`,`player_id`);--> statement-breakpoint
CREATE TABLE `song_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`player_id` text NOT NULL,
	`song_id` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_requests_player_song` ON `song_requests` (`event_id`,`player_id`,`song_id`);--> statement-breakpoint
CREATE TABLE `songs` (
	`id` text PRIMARY KEY NOT NULL,
	`youtube_video_id` text NOT NULL,
	`title` text NOT NULL,
	`artist` text NOT NULL,
	`artwork_url` text,
	`duration_seconds` integer,
	`genre` text,
	`clean_status` text DEFAULT 'REVIEW_REQUIRED' NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `songs_youtube_video_id_unique` ON `songs` (`youtube_video_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `votes` (
	`round_id` text NOT NULL,
	`player_id` text NOT NULL,
	`song_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`round_id`) REFERENCES `voting_rounds`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_votes_round_player` ON `votes` (`round_id`,`player_id`);--> statement-breakpoint
CREATE INDEX `idx_votes_round_song` ON `votes` (`round_id`,`song_id`);--> statement-breakpoint
CREATE TABLE `voting_rounds` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`round_number` integer NOT NULL,
	`status` text NOT NULL,
	`started_at` integer,
	`voting_ends_at` integer,
	`winning_song_id` text,
	`resolved_at` integer,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`winning_song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_round_event_number` ON `voting_rounds` (`event_id`,`round_number`);--> statement-breakpoint
CREATE INDEX `idx_round_event_status` ON `voting_rounds` (`event_id`,`status`);
--> statement-breakpoint
PRAGMA optimize;
