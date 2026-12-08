# itue301-exam-d25IT120-b

## Lazy Loading Performance Evidence (`npm run build`)

| Build Mode | Main JS Bundle (`dist/assets/index-*.js`) | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before (static import) | `275.49 kB` (gzip: `86.45 kB`) | None |
| After (`React.lazy` + `Suspense`) | `276.87 kB` (gzip: `87.08 kB`) | `0.59 kB` (gzip: `0.37 kB`) |

## Richardson Maturity Model

This API reaches **Level 2** of the Richardson Maturity Model.
It exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

### Level-by-Level Breakdown
- **Level 0 (Swamp of POX):** Not used — requests are not funneled through a single RPC endpoint.
- **Level 1 (Resources):** Achieved — endpoints are organized around noun-based resources under `/api/v1/auth`, `/api/v1/doctors`, and `/api/v1/appointments` (including item identifiers like `/api/v1/doctors/:id` and `/api/v1/appointments/:id`).
- **Level 2 (HTTP Verbs & Status Codes):** Achieved — uses `GET` for safe reads, `POST` for resource creation, and `PATCH` for partial state updates (`isAvailable`, `cancel`, `status`), paired with accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- **Level 3 (HATEOAS / Hypermedia Controls):** Not implemented — responses return clean JSON payloads without `_links` hypermedia controls for state transitions.
