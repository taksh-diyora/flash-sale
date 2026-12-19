## Phase 1: Domain Modeling

- New orders start as `PENDING`; they can become `PAID`, `CANCELLED`, or `EXPIRED`. These final states cannot change.
- Payments use a shared gateway contract and a registry to select the gateway from configuration.
- Money is stored in integer cents. Orders are built and validated with `OrderBuilder`.
- Domain-specific errors extend `DomainError` and include an error code.
- Stock release, audit events, and the slow gateway are deferred until their supporting flows are ready.