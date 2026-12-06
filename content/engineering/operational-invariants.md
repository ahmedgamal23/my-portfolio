# Make operational invariants visible

*An engineering note based on the Rafiq EF Core model and README.*

Scheduling and billing are full of rules that are easy to describe in a meeting and easy to miss in concurrent requests. The Rafiq repository makes several of those rules visible in backend code and database configuration.

## Scheduling constraints

Appointments depend on doctor schedules, exceptions, clinic operating mode, and the selected date and time. The documented workflow checks working hours, schedule exceptions, and conflicts before an appointment is accepted. A unique index on doctor schedule exceptions by doctor and date supports an unambiguous exception record for that pair.

These rules should be checked in the application, but the persistence model should also protect data shape where it can. A useful review asks which constraints must still hold when two requests arrive close together and whether the database enforces the final invariant.

## Billing concurrency

Invoice amounts and payments need consistent numeric precision. Rafiq configures explicit decimal precision for invoice totals and related financial values. The invoice also has a SQL Server row-version property, giving the application a concurrency token to detect conflicting updates instead of silently overwriting a newer value.

The interface still needs a clear recovery path when a conflict is detected. A concurrency token surfaces the conflict; the application must decide whether to reload, retry a safe operation, or ask an authorized user to review it.

## Test the rules around state changes

Focused coverage should exercise boundary cases: overlapping appointments, schedule exceptions, a duplicate close or settlement, and two payment updates based on the same invoice version. The repository notes documented constraints, but this article does not claim specific test coverage or measured throughput for those scenarios.
