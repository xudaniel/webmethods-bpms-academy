-- Storage only. Tables are created later by Database Component Configurator.
-- IBM webMethods Installer 12.1 requires a ProcessEngine component and a
-- ProcessAudit component, and, when you archive, an Archive component in a
-- different database on the same server:
-- https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components
-- wmpe is created by POSTGRES_DB. These two are the other databases.
-- One login (POSTGRES_USER) owns all three. That is a laptop shortcut.
-- The installer guide's own pattern is a database user per component.

CREATE DATABASE wmpa;
CREATE DATABASE wmarchive;
