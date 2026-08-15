CREATE TABLE `learningProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contentId` int NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `learningProgress_id` PRIMARY KEY(`id`),
	CONSTRAINT `learning_progress_user_content_unique` UNIQUE(`userId`,`contentId`)
);
--> statement-breakpoint
ALTER TABLE `learningProgress` ADD CONSTRAINT `learningProgress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `learningProgress` ADD CONSTRAINT `learningProgress_contentId_contentItems_id_fk` FOREIGN KEY (`contentId`) REFERENCES `contentItems`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `learning_progress_user_completed_idx` ON `learningProgress` (`userId`,`completedAt`);