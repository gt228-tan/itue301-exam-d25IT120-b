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

## Caching Response-Time Evidence (`GET /api/v1/doctors`)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `6` | `4` |
| 2 | `6` | `3` |
| 3 | `5` | `6` |
| **Average** | **`5.67`** | **`4.33`** |

Serving `GET /api/v1/doctors` from `node-cache` eliminates the MongoDB query and network round-trip, reducing average response time from `5.67 ms` (`MISS`) to `4.33 ms` (`HIT`).

## Event-Driven Reminder Console Evidence (`POST /api/v1/appointments`)

```text
[POST] [/api/v1/appointments] [201] [24.53 ms]
[REMINDER] done 2026-12-08T10:21:38.735Z appointmentNo=MS1796725296712678
[POST] [/api/v1/appointments] [409] [3.55 ms]
[GET] [/api/v1/appointments/my] [200] [13.08 ms]
[GET] [/api/v1/appointments/my] [304] [6.15 ms]
```

## Scaling Analysis (3 Load-Balanced Instances)

With 3 instances behind a load balancer, `node-cache` becomes inconsistent across instances (a `PATCH` invalidates only one instance's memory, leaving the other two serving stale doctor availability), and an in-process `EventEmitter` keeps events trapped inside a single process and risks losing pending 2-second reminders on instance restart. Simultaneously, the check-then-insert slot-clash check has a race condition: two patients hitting different instances at the exact same moment can both pass `Appointment.findOne` before either writes, double-booking the slot. To preserve **stateless service design**—where no instance holds local mutable state and any instance can handle any request identically—replace `node-cache` with a shared **Redis** cache, replace `EventEmitter` with a durable message queue (such as **BullMQ/Redis** or **RabbitMQ**), and enforce slot uniqueness at the database layer using a **MongoDB unique partial compound index** on `{ doctorId, date, timeSlot }` (for `status !== 'cancelled'`).
