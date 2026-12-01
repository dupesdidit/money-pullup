ALTER TABLE `event_songs` ADD `started_at` integer;--> statement-breakpoint
ALTER TABLE `event_songs` ADD `queue_pull` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `events` ADD `stage_seen_at` integer;
