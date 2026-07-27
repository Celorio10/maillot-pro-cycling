CREATE TABLE `saves` (
	`id` text PRIMARY KEY NOT NULL,
	`user_email` text NOT NULL,
	`rider_name` text NOT NULL,
	`season` integer NOT NULL,
	`week` integer NOT NULL,
	`uci_points` integer DEFAULT 0 NOT NULL,
	`game_state` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_email`) REFERENCES `users`(`email`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `saves_user_updated_idx` ON `saves` (`user_email`,`updated_at`);--> statement-breakpoint
CREATE INDEX `saves_leaderboard_idx` ON `saves` (`uci_points`);--> statement-breakpoint
CREATE TABLE `users` (
	`email` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL
);
