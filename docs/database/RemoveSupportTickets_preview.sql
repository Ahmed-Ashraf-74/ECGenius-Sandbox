BEGIN TRANSACTION;
DROP TABLE [support_ticket_messages];

DROP TABLE [support_tickets];

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261127001528_RemoveSupportTickets', N'10.0.14');

COMMIT;
GO
