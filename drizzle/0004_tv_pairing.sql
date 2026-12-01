CREATE TABLE `tv_pairings` (
	`code` text PRIMARY KEY NOT NULL,
	`secret_hash` text NOT NULL,
	`slug` text,
	`producer_key` text,
	`created_at` integer NOT NULL
);
