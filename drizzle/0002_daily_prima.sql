ALTER TABLE `memberOrders` ADD `paymentProvider` enum('stripe','wechat_pay','alipay') DEFAULT 'stripe' NOT NULL;--> statement-breakpoint
ALTER TABLE `memberOrders` ADD `providerOrderId` varchar(128);--> statement-breakpoint
ALTER TABLE `memberOrders` ADD `providerTransactionId` varchar(255);--> statement-breakpoint
ALTER TABLE `memberOrders` ADD CONSTRAINT `member_order_provider_order_unique` UNIQUE(`paymentProvider`,`providerOrderId`);