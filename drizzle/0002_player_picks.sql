CREATE TABLE `player_picks` (
	`event_id` text NOT NULL,
	`player_id` text NOT NULL,
	`song_id` text NOT NULL,
	`rank` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_player_picks_song` ON `player_picks` (`event_id`,`player_id`,`song_id`);--> statement-breakpoint
CREATE INDEX `idx_player_picks_event_song` ON `player_picks` (`event_id`,`song_id`);
