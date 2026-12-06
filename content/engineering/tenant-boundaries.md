# Tenant boundaries in a nursery platform

*An architecture note based on the Tamyinni repository and its security review.*

Multi-tenant access is a request-scoping problem as much as a database problem. A request must carry an authenticated identity, the server must resolve the tenant that identity belongs to, and each data operation must remain inside that tenant scope.

## Keep scope server-owned

Tamyinni's API uses JWT authentication. The project security review records a key design rule: create and update requests should not be allowed to choose their own `TenantId` or audit identity. Those values come from the authenticated request context. A browser can ask to change a record, but it cannot decide which tenant owns the record.

This reduces the number of trust decisions pushed to the client. It also means that services need access to a request-scoped identity and tenant context, and that background jobs need an explicit tenant scope of their own.

## Check relationships, not only identifiers

An identifier in a URL is not proof of authorization. The documented parent endpoints validate the relationship between the parent account and the requested student before returning child data. Returning the same not-found response for an unrelated record also avoids confirming whether another tenant's record exists.

## Test the boundary where it can fail

The repository includes SQL Server integration coverage for tenant isolation, alongside tests for security and validation. Integration coverage matters here because the invariant spans authentication context, application services, and EF Core data access. A unit test for one service cannot demonstrate that every query remains properly scoped.

## Trade-off

Centralized tenant scoping can make normal application queries safer and more consistent, but it adds an implicit dependency: code must run with a valid tenant context. Administrative cross-tenant operations and scheduled work should therefore use deliberate, auditable paths rather than quietly bypassing the usual scope.

These notes describe the supplied code and project documents; they make no claim about production tenant counts or measured security outcomes.
