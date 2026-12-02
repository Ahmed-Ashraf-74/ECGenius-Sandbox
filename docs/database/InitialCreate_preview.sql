IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [facilities] (
    [facility_id] uniqueidentifier NOT NULL,
    [facility_name] nvarchar(200) NOT NULL,
    [address] nvarchar(300) NOT NULL,
    [phone] nvarchar(30) NULL,
    [email] nvarchar(256) NULL,
    [created_at] datetime2 NOT NULL,
    CONSTRAINT [PK_facilities] PRIMARY KEY ([facility_id])
);

CREATE TABLE [roles] (
    [role_id] int NOT NULL IDENTITY,
    [role_name] nvarchar(40) NOT NULL,
    [description] nvarchar(250) NOT NULL,
    CONSTRAINT [PK_roles] PRIMARY KEY ([role_id])
);

CREATE TABLE [ecg_devices] (
    [device_id] uniqueidentifier NOT NULL,
    [facility_id] uniqueidentifier NULL,
    [device_name] nvarchar(150) NOT NULL,
    [serial_number] nvarchar(100) NOT NULL,
    [manufacturer] nvarchar(100) NOT NULL,
    [model] nvarchar(100) NOT NULL,
    [connection_type] nvarchar(80) NOT NULL,
    [status] nvarchar(32) NOT NULL,
    [last_connected_at] datetime2 NULL,
    CONSTRAINT [PK_ecg_devices] PRIMARY KEY ([device_id]),
    CONSTRAINT [FK_ecg_devices_facilities_facility_id] FOREIGN KEY ([facility_id]) REFERENCES [facilities] ([facility_id]) ON DELETE NO ACTION
);

CREATE TABLE [users] (
    [user_id] uniqueidentifier NOT NULL,
    [role_id] int NOT NULL,
    [full_name] nvarchar(150) NOT NULL,
    [email] nvarchar(256) COLLATE Latin1_General_100_CI_AS_SC NOT NULL,
    [password_hash] nvarchar(512) NOT NULL,
    [phone] nvarchar(30) NULL,
    [account_status] nvarchar(32) NOT NULL,
    [created_at] datetime2 NOT NULL,
    [updated_at] datetime2 NOT NULL,
    CONSTRAINT [PK_users] PRIMARY KEY ([user_id]),
    CONSTRAINT [FK_users_roles_role_id] FOREIGN KEY ([role_id]) REFERENCES [roles] ([role_id]) ON DELETE NO ACTION
);

CREATE TABLE [audit_logs] (
    [log_id] uniqueidentifier NOT NULL,
    [user_id] uniqueidentifier NULL,
    [action] nvarchar(100) NOT NULL,
    [table_name] nvarchar(100) NOT NULL,
    [record_id] uniqueidentifier NULL,
    [old_values] nvarchar(max) NULL,
    [new_values] nvarchar(max) NULL,
    [ip_address] nvarchar(45) NULL,
    [created_at] datetime2 NOT NULL,
    CONSTRAINT [PK_audit_logs] PRIMARY KEY ([log_id]),
    CONSTRAINT [FK_audit_logs_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [doctors] (
    [doctor_id] uniqueidentifier NOT NULL,
    [user_id] uniqueidentifier NOT NULL,
    [facility_id] uniqueidentifier NULL,
    [requested_facility_name] nvarchar(200) NULL,
    [specialization] nvarchar(100) NOT NULL,
    [license_number] nvarchar(100) NOT NULL,
    [created_at] datetime2 NOT NULL,
    [license_verification_status] nvarchar(32) NOT NULL,
    [reviewed_by_user_id] uniqueidentifier NULL,
    [reviewed_at] datetime2 NULL,
    [verification_notes] nvarchar(500) NULL,
    CONSTRAINT [PK_doctors] PRIMARY KEY ([doctor_id]),
    CONSTRAINT [FK_doctors_facilities_facility_id] FOREIGN KEY ([facility_id]) REFERENCES [facilities] ([facility_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_doctors_users_reviewed_by_user_id] FOREIGN KEY ([reviewed_by_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_doctors_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [notifications] (
    [notification_id] uniqueidentifier NOT NULL,
    [user_id] uniqueidentifier NOT NULL,
    [title] nvarchar(200) NOT NULL,
    [message] nvarchar(max) NOT NULL,
    [notification_type] nvarchar(32) NOT NULL,
    [is_read] bit NOT NULL,
    [created_at] datetime2 NOT NULL,
    [read_at] datetime2 NULL,
    CONSTRAINT [PK_notifications] PRIMARY KEY ([notification_id]),
    CONSTRAINT [FK_notifications_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [patients] (
    [patient_id] uniqueidentifier NOT NULL,
    [user_id] uniqueidentifier NOT NULL,
    [registered_by_user_id] uniqueidentifier NULL,
    [date_of_birth] date NOT NULL,
    [gender] nvarchar(32) NOT NULL,
    [address] nvarchar(300) NULL,
    [blood_type] nvarchar(10) NULL,
    [profile_status] nvarchar(32) NOT NULL,
    [created_at] datetime2 NOT NULL,
    CONSTRAINT [PK_patients] PRIMARY KEY ([patient_id]),
    CONSTRAINT [FK_patients_users_registered_by_user_id] FOREIGN KEY ([registered_by_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_patients_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [doctor_patients] (
    [doctor_patient_id] uniqueidentifier NOT NULL,
    [doctor_id] uniqueidentifier NOT NULL,
    [patient_id] uniqueidentifier NOT NULL,
    [assigned_at] datetime2 NOT NULL,
    [relationship_status] nvarchar(32) NOT NULL,
    CONSTRAINT [PK_doctor_patients] PRIMARY KEY ([doctor_patient_id]),
    CONSTRAINT [FK_doctor_patients_doctors_doctor_id] FOREIGN KEY ([doctor_id]) REFERENCES [doctors] ([doctor_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_doctor_patients_patients_patient_id] FOREIGN KEY ([patient_id]) REFERENCES [patients] ([patient_id]) ON DELETE NO ACTION
);

CREATE TABLE [examinations] (
    [examination_id] uniqueidentifier NOT NULL,
    [patient_id] uniqueidentifier NOT NULL,
    [requested_by_doctor_id] uniqueidentifier NULL,
    [created_by_user_id] uniqueidentifier NULL,
    [device_id] uniqueidentifier NULL,
    [source_type] nvarchar(32) NOT NULL,
    [status] nvarchar(32) NOT NULL,
    [performed_at] datetime2 NOT NULL,
    [created_at] datetime2 NOT NULL,
    [updated_at] datetime2 NOT NULL,
    CONSTRAINT [PK_examinations] PRIMARY KEY ([examination_id]),
    CONSTRAINT [FK_examinations_doctors_requested_by_doctor_id] FOREIGN KEY ([requested_by_doctor_id]) REFERENCES [doctors] ([doctor_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_examinations_ecg_devices_device_id] FOREIGN KEY ([device_id]) REFERENCES [ecg_devices] ([device_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_examinations_patients_patient_id] FOREIGN KEY ([patient_id]) REFERENCES [patients] ([patient_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_examinations_users_created_by_user_id] FOREIGN KEY ([created_by_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [ecg_files] (
    [file_id] uniqueidentifier NOT NULL,
    [examination_id] uniqueidentifier NOT NULL,
    [file_name] nvarchar(260) NOT NULL,
    [file_path] nvarchar(600) NOT NULL,
    [file_type] nvarchar(80) NOT NULL,
    [file_size] bigint NOT NULL,
    [uploaded_at] datetime2 NOT NULL,
    [data_format] nvarchar(80) NULL,
    [sampling_rate] int NULL,
    [lead_count] int NULL,
    [duration_seconds] decimal(10,3) NULL,
    [signal_unit] nvarchar(40) NULL,
    [checksum] nvarchar(128) NOT NULL,
    CONSTRAINT [PK_ecg_files] PRIMARY KEY ([file_id]),
    CONSTRAINT [AK_ecg_files_file_id_examination_id] UNIQUE ([file_id], [examination_id]),
    CONSTRAINT [FK_ecg_files_examinations_examination_id] FOREIGN KEY ([examination_id]) REFERENCES [examinations] ([examination_id]) ON DELETE NO ACTION
);

CREATE TABLE [support_tickets] (
    [ticket_id] uniqueidentifier NOT NULL,
    [created_by_user_id] uniqueidentifier NOT NULL,
    [assigned_to_user_id] uniqueidentifier NULL,
    [examination_id] uniqueidentifier NULL,
    [subject] nvarchar(200) NOT NULL,
    [description] nvarchar(max) NOT NULL,
    [priority] nvarchar(32) NOT NULL,
    [status] nvarchar(32) NOT NULL,
    [created_at] datetime2 NOT NULL,
    [updated_at] datetime2 NOT NULL,
    [resolved_at] datetime2 NULL,
    CONSTRAINT [PK_support_tickets] PRIMARY KEY ([ticket_id]),
    CONSTRAINT [FK_support_tickets_examinations_examination_id] FOREIGN KEY ([examination_id]) REFERENCES [examinations] ([examination_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_support_tickets_users_assigned_to_user_id] FOREIGN KEY ([assigned_to_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_support_tickets_users_created_by_user_id] FOREIGN KEY ([created_by_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [ai_analyses] (
    [analysis_id] uniqueidentifier NOT NULL,
    [examination_id] uniqueidentifier NOT NULL,
    [input_file_id] uniqueidentifier NOT NULL,
    [model_name] nvarchar(150) NOT NULL,
    [model_version] nvarchar(50) NOT NULL,
    [predicted_result] nvarchar(max) NULL,
    [confidence_score] decimal(9,6) NULL,
    [findings] nvarchar(max) NULL,
    [raw_response] nvarchar(max) NULL,
    [status] nvarchar(32) NOT NULL,
    [processing_time_ms] decimal(12,3) NULL,
    [error_message] nvarchar(max) NULL,
    [created_at] datetime2 NOT NULL,
    [completed_at] datetime2 NULL,
    CONSTRAINT [PK_ai_analyses] PRIMARY KEY ([analysis_id]),
    CONSTRAINT [AK_ai_analyses_analysis_id_examination_id] UNIQUE ([analysis_id], [examination_id]),
    CONSTRAINT [FK_ai_analyses_ecg_files_input_file_id_examination_id] FOREIGN KEY ([input_file_id], [examination_id]) REFERENCES [ecg_files] ([file_id], [examination_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_ai_analyses_examinations_examination_id] FOREIGN KEY ([examination_id]) REFERENCES [examinations] ([examination_id]) ON DELETE NO ACTION
);

CREATE TABLE [support_ticket_messages] (
    [message_id] uniqueidentifier NOT NULL,
    [ticket_id] uniqueidentifier NOT NULL,
    [sender_user_id] uniqueidentifier NOT NULL,
    [message] nvarchar(max) NOT NULL,
    [created_at] datetime2 NOT NULL,
    CONSTRAINT [PK_support_ticket_messages] PRIMARY KEY ([message_id]),
    CONSTRAINT [FK_support_ticket_messages_support_tickets_ticket_id] FOREIGN KEY ([ticket_id]) REFERENCES [support_tickets] ([ticket_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_support_ticket_messages_users_sender_user_id] FOREIGN KEY ([sender_user_id]) REFERENCES [users] ([user_id]) ON DELETE NO ACTION
);

CREATE TABLE [reports] (
    [report_id] uniqueidentifier NOT NULL,
    [examination_id] uniqueidentifier NOT NULL,
    [ai_analysis_id] uniqueidentifier NULL,
    [created_by_doctor_id] uniqueidentifier NULL,
    [supersedes_report_id] uniqueidentifier NULL,
    [report_title] nvarchar(200) NOT NULL,
    [report_content] nvarchar(max) NOT NULL,
    [doctor_notes] nvarchar(max) NULL,
    [status] nvarchar(32) NOT NULL,
    [created_at] datetime2 NOT NULL,
    [updated_at] datetime2 NOT NULL,
    [generated_at] datetime2 NULL,
    CONSTRAINT [PK_reports] PRIMARY KEY ([report_id]),
    CONSTRAINT [AK_reports_report_id_examination_id] UNIQUE ([report_id], [examination_id]),
    CONSTRAINT [ck_reports_no_self_predecessor] CHECK ([supersedes_report_id] IS NULL OR [supersedes_report_id] <> [report_id]),
    CONSTRAINT [FK_reports_ai_analyses_ai_analysis_id_examination_id] FOREIGN KEY ([ai_analysis_id], [examination_id]) REFERENCES [ai_analyses] ([analysis_id], [examination_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_reports_doctors_created_by_doctor_id] FOREIGN KEY ([created_by_doctor_id]) REFERENCES [doctors] ([doctor_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_reports_examinations_examination_id] FOREIGN KEY ([examination_id]) REFERENCES [examinations] ([examination_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_reports_reports_supersedes_report_id_examination_id] FOREIGN KEY ([supersedes_report_id], [examination_id]) REFERENCES [reports] ([report_id], [examination_id]) ON DELETE NO ACTION
);

CREATE TABLE [doctor_reviews] (
    [review_id] uniqueidentifier NOT NULL,
    [analysis_id] uniqueidentifier NULL,
    [report_id] uniqueidentifier NOT NULL,
    [examination_id] uniqueidentifier NOT NULL,
    [doctor_id] uniqueidentifier NOT NULL,
    [decision] nvarchar(32) NOT NULL,
    [is_deciding] bit NOT NULL DEFAULT CAST(0 AS bit),
    [notes] nvarchar(max) NULL,
    [reviewed_at] datetime2 NOT NULL,
    CONSTRAINT [PK_doctor_reviews] PRIMARY KEY ([review_id]),
    CONSTRAINT [FK_doctor_reviews_ai_analyses_analysis_id_examination_id] FOREIGN KEY ([analysis_id], [examination_id]) REFERENCES [ai_analyses] ([analysis_id], [examination_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_doctor_reviews_doctors_doctor_id] FOREIGN KEY ([doctor_id]) REFERENCES [doctors] ([doctor_id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_doctor_reviews_reports_report_id_examination_id] FOREIGN KEY ([report_id], [examination_id]) REFERENCES [reports] ([report_id], [examination_id]) ON DELETE NO ACTION
);

CREATE INDEX [IX_ai_analyses_examination_id] ON [ai_analyses] ([examination_id]);

CREATE INDEX [IX_ai_analyses_input_file_id_examination_id] ON [ai_analyses] ([input_file_id], [examination_id]);

CREATE INDEX [IX_audit_logs_user_id] ON [audit_logs] ([user_id]);

CREATE UNIQUE INDEX [IX_doctor_patients_doctor_id_patient_id] ON [doctor_patients] ([doctor_id], [patient_id]);

CREATE INDEX [IX_doctor_patients_patient_id] ON [doctor_patients] ([patient_id]);

CREATE INDEX [IX_doctor_reviews_analysis_id_examination_id] ON [doctor_reviews] ([analysis_id], [examination_id]);

CREATE INDEX [IX_doctor_reviews_doctor_id] ON [doctor_reviews] ([doctor_id]);

CREATE INDEX [IX_doctor_reviews_report_id] ON [doctor_reviews] ([report_id]);

CREATE INDEX [IX_doctor_reviews_report_id_examination_id] ON [doctor_reviews] ([report_id], [examination_id]);

CREATE UNIQUE INDEX [ux_doctor_reviews_deciding_report] ON [doctor_reviews] ([report_id]) WHERE [is_deciding] = 1;

CREATE INDEX [IX_doctors_facility_id] ON [doctors] ([facility_id]);

CREATE UNIQUE INDEX [IX_doctors_license_number] ON [doctors] ([license_number]);

CREATE INDEX [IX_doctors_reviewed_by_user_id] ON [doctors] ([reviewed_by_user_id]);

CREATE UNIQUE INDEX [IX_doctors_user_id] ON [doctors] ([user_id]);

CREATE INDEX [IX_ecg_devices_facility_id] ON [ecg_devices] ([facility_id]);

CREATE UNIQUE INDEX [IX_ecg_devices_serial_number] ON [ecg_devices] ([serial_number]);

CREATE INDEX [IX_ecg_files_examination_id] ON [ecg_files] ([examination_id]);

CREATE INDEX [IX_examinations_created_by_user_id] ON [examinations] ([created_by_user_id]);

CREATE INDEX [IX_examinations_device_id] ON [examinations] ([device_id]);

CREATE INDEX [IX_examinations_patient_id] ON [examinations] ([patient_id]);

CREATE INDEX [IX_examinations_requested_by_doctor_id] ON [examinations] ([requested_by_doctor_id]);

CREATE INDEX [IX_notifications_user_id] ON [notifications] ([user_id]);

CREATE INDEX [IX_patients_registered_by_user_id] ON [patients] ([registered_by_user_id]);

CREATE UNIQUE INDEX [IX_patients_user_id] ON [patients] ([user_id]);

CREATE INDEX [IX_reports_ai_analysis_id_examination_id] ON [reports] ([ai_analysis_id], [examination_id]);

CREATE INDEX [IX_reports_created_by_doctor_id] ON [reports] ([created_by_doctor_id]);

CREATE INDEX [IX_reports_examination_id] ON [reports] ([examination_id]);

CREATE INDEX [IX_reports_supersedes_report_id_examination_id] ON [reports] ([supersedes_report_id], [examination_id]);

CREATE UNIQUE INDEX [IX_roles_role_name] ON [roles] ([role_name]);

CREATE INDEX [IX_support_ticket_messages_sender_user_id] ON [support_ticket_messages] ([sender_user_id]);

CREATE INDEX [IX_support_ticket_messages_ticket_id] ON [support_ticket_messages] ([ticket_id]);

CREATE INDEX [IX_support_tickets_assigned_to_user_id] ON [support_tickets] ([assigned_to_user_id]);

CREATE INDEX [IX_support_tickets_created_by_user_id] ON [support_tickets] ([created_by_user_id]);

CREATE INDEX [IX_support_tickets_examination_id] ON [support_tickets] ([examination_id]);

CREATE UNIQUE INDEX [IX_users_email] ON [users] ([email]);

CREATE INDEX [IX_users_role_id] ON [users] ([role_id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261120024242_InitialCreate', N'10.0.14');

COMMIT;
GO
