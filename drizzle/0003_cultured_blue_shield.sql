ALTER TABLE `memberOrders` MODIFY COLUMN `stripeCheckoutSessionId` varchar(255);--> statement-breakpoint
ALTER TABLE `memberships` ADD `paymentProvider` enum('stripe','wechat_pay','alipay') DEFAULT 'stripe' NOT NULL;--> statement-breakpoint
ALTER TABLE `memberships` ADD `providerOrderId` varchar(128);--> statement-breakpoint
ALTER TABLE `memberships` ADD `providerTransactionId` varchar(255);--> statement-breakpoint
ALTER TABLE `memberships` ADD CONSTRAINT `membership_provider_order_unique` UNIQUE(`paymentProvider`,`providerOrderId`);