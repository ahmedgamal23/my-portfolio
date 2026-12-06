# A deployment boundary for clinic software

*An architecture note based on the Rafiq project README and backend source.*

Rafiq supports solo practices and multi-doctor clinics. Its README describes a per-installation data model: each organization runs the same application version against its own SQL Server database. The API does not select a database from the signed-in user's identity.

## Make the installation profile explicit

Deployment configuration chooses the installation profile, business model, and optional feature flags before the application starts. This keeps configuration about how a clinic is operated separate from settings that a client account can change from a browser.

The `ApplicationDbContext` maps clinic settings and operational data together: clinics, doctors, patients, appointments, consultations, prescriptions, invoices, inventory, insurance, and audit records. The same application can support a solo or polyclinic workflow while the installation determines its data boundary.

## Trade-offs

A dedicated database per installation creates a clear operational boundary between organizations and avoids request-time database routing. In exchange, each installation needs its own connection configuration, migrations, backups, and deployment operations. That trade-off is reasonable when explicit customer isolation is more important than centralizing those operational tasks.

The profile should be established before operational data is created. The README notes that changing to an incompatible profile after data exists is guarded because the data model and workflows depend on that choice.

## Verify the boundary

In deployment, inspect the actual connection configuration and confirm the running API uses the intended database. Test migrations on an isolated installation and verify that a second organization's database is not reachable through the same API configuration. Keep connection strings and signing secrets outside committed configuration.

This note describes the repository's documented deployment model; it does not claim a production hosting arrangement or customer count.
