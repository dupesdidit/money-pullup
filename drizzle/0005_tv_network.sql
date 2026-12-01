ALTER TABLE `tv_pairings` ADD `network_hash` text;--> statement-breakpoint
ALTER TABLE `tv_pairings` ADD `seen_at` integer;--> statement-breakpoint
CREATE INDEX `idx_tv_pairings_network` ON `tv_pairings` (`network_hash`);
