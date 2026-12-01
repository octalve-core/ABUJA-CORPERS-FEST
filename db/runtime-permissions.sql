-- Run as the festival database owner only, after db/schema.sql and creation of the restricted festival_app role.
GRANT USAGE ON SCHEMA public TO festival_app;
GRANT SELECT, INSERT ON TABLE registrations, admin_audit TO festival_app;
GRANT SELECT, INSERT, DELETE ON TABLE admin_sessions TO festival_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE request_limits TO festival_app;
GRANT USAGE, SELECT ON SEQUENCE admin_audit_id_seq TO festival_app;
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE registrations, admin_audit FROM festival_app;
REVOKE UPDATE, TRUNCATE ON TABLE admin_sessions FROM festival_app;
REVOKE TRUNCATE ON TABLE request_limits FROM festival_app;
