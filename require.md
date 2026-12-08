# MediSlot — Project Requirements

## Scenario
MediSlot, a multi-speciality clinic, takes appointments on the phone and writes them in a register. Two patients are often given the same doctor and time slot, patients cannot see their bookings, and the doctor list page is slow in the morning rush. Build a web platform where patients book and track appointments, doctors move patients through the visit, and frequently read data is served quickly without blocking the API.

---

## Data Entities (Exact Collection Names)
- **User**: `name`, `email`, `password` (hashed), `phone`, `role` (`patient` | `doctor` | `admin`)
- **Doctor**: `name`, `specialization`, `consultationFee`, `isAvailable` (Boolean)
- **Appointment**: `appointmentNo`, `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date`, `timeSlot`, `visitType` (`in-person` | `video`), `fee`, `status` (`booked` | `checked-in` | `in-consultation` | `completed` | `cancelled`)

## User Roles
- `Patient`
- `Doctor`
- `Admin`

## Business Rules
- **Consultation Fee Calculation**: `fee` = doctor's `consultationFee`, or **80%** of it for a `video` visit (rounded to the nearest rupee).
  - *Example*: ₹500 doctor, video visit = ₹400.
- **Allowed Time Slots**: `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.
- **Conflict Prevention**: Prevent double-booking the same doctor and time slot on a given date.

---

## Mandatory Technical Requirements

### Frontend (React)
1. **Pages & Routing**:
   - At least three distinct pages (`Login`, `BookAppointment`, `MyAppointments`) plus a lazy-loaded `Doctor Panel`.
   - Client-side routing where `BookAppointment` and `MyAppointments` are protected routes, and `Doctor Panel` requires role `doctor`.
2. **Code Splitting / Lazy Loading**:
   - Lazy-loaded route (`Doctor Panel`) using `React.lazy` + `Suspense`, with build evidence showing it produces a separate bundle chunk.
3. **Reusable Components**:
   - Reusable `AppointmentCard` component that accepts props and renders appointment details.
4. **State Management**:
   - Global auth state managed via `useState` / `useContext` or `Zustand`.
5. **API Integration & UX**:
   - API calls from React using `fetch` or `Axios`.
   - Display a loading state while data is being fetched.

### Backend (Express + MongoDB)
6. **REST API**:
   - Express backend exposing at least **8 REST endpoints** under `/api/v1/`.
7. **Authentication & Security**:
   - JWT authentication and `bcrypt` password hashing.
8. **Middleware**:
   - All protected routes pass through a custom `authGuard` middleware.
   - Role-restricted routes also pass through `authorize(role)`.
   - A global `requestLogger` middleware applied to every request.
9. **Database & Validation**:
   - MongoDB collections for `User`, `Doctor`, and `Appointment` using Mongoose schemas.
   - Schema-level validation (`required`, `unique`, `enum`, `min`/`max`, `match`).
10. **Performance & Non-Blocking Work**:
    - In-memory caching with `node-cache` (e.g., for frequently read data like the doctor list).
    - Asynchronous background work with a custom Node.js `EventEmitter` (non-blocking API).
    - Both caching and async event handling must be supported by measured evidence.
