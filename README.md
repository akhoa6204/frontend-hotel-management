# Diamond Sea Hotel Booking & Operations

<p align="center">
  <strong>A full hotel booking journey for guests, paired with an operations workspace for hotel staff.</strong>
</p>

<p align="center">
  React 19 · TypeScript · Vite · Material UI · TanStack Query · Redux Toolkit · i18next
</p>

Diamond Sea is a personal full-stack hotel management project inspired by a modern beachfront stay in Da Nang. This repository contains the frontend application: a bilingual customer booking experience and a role-aware workspace for reception, housekeeping, and hotel administrators.

The interface is split into two focused design systems: a calm, editorial hospitality experience for guests and a compact, operational interface for hotel staff.

## Contents

- [Highlights](#highlights)
- [Design & Prototype](#design--prototype)
- [Client UI](#client-ui)
- [Product Areas](#product-areas)
- [Tech Stack](#tech-stack)
- [Application Flow](#application-flow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Backend Integration](#backend-integration)
- [Personal Project](#personal-project)

## Highlights

### Guest experience

- Search available room types by check-in, check-out, and guest count.
- Browse room photography, amenities, pricing, capacity, and guest reviews.
- Create bookings with guest details, arrival information, promotion codes, and price quotations.
- Continue through payment creation, checkout-link/QR instructions, and payment status tracking.
- Register, sign in, request a password reset, and set a new password.
- Review personal bookings, reservation details, payment information, and cancellation options.
- Maintain profile information and account security.
- Create and view reviews for completed stays.
- Switch the interface between Vietnamese and English without reloading the page.

### Hotel operations

- Role-aware workspaces for `ADMIN`, `RECEPTIONIST`, and `HOUSEKEEPING` users.
- Operational dashboard with bookings, arrivals, departures, revenue, occupancy, and review summaries.
- Booking management with room selection, quotations, payments, services, housekeeping details, check-in, check-out, and cancellation.
- Room and room-type inventory management, including amenities and image uploads.
- Housekeeping task assignment and status management.
- Weekly staff scheduling with reusable shift definitions.
- Promotion, hotel service, review visibility, and employee account management.
- Separate staff profile and security settings.

## Design & Prototype

The complete UI is available as one Figma file with a clickable prototype:

**[Diamond Sea - Design System & Prototype](https://www.figma.com/design/99Zlu1G6JNfoxxfNn8VsJC)**

| Page | What it contains |
| --- | --- |
| Design System | Foundations sheet (colour ramps, semantic tokens, typography, logo) and a `❖ Components` board with 25 component sets and 51 variants: buttons, chips, inputs, selects, tabs, segmented controls, pagination, KPI strip, table rows, sidebar, top bars, mobile bottom nav, client header and footer. Also 105 colour styles and 13 text styles. |
| Client | 46 guest screens in the **Gốm lam** style at desktop (1440px), tablet (834px) and mobile (390px), with prototype flows starting at the Home screen for each size. |
| Quản trị | 428 operations screens grouped by role: Manager (desktop, tablet, mobile), Front desk, Housekeeping and the staff phone app. Covers booking, check-in, in-stay services, inspection, checkout, billing, housekeeping, maintenance, rates, promotions, reports, staff shifts and settings, plus their dialogs and feedback states. |

To try the prototype, open a page and press **Present** (▶). Each role or screen size has its own flow in the flow list. On the Quản trị page these are Manager desktop, Front desk, Housekeeping, Staff phone, Manager tablet and Manager mobile.

The design follows the roles used by the app: Manager, Front desk and Housekeeping. Extra charges are recorded during the checkout room inspection, and checkout runs in the order inspect → pay → clean.

## Client UI

The guest side follows the **Gốm lam** design: white glaze, cobalt blue and arched frames, inspired by Vietnamese blue-and-white ceramics. Every screen was designed for desktop, tablet and mobile.

The images below are exported from the design file and stored in [`images/client`](images/client): `desktop/` (1440px), `tablet/` (834px) and `mobile/` (390px). Content in the designs is sample data.

### Desktop

<table>
  <tr><td align="center" valign="top"><strong>Home</strong><br><img src="images/client/desktop/home.jpg" alt="desktop home" width="280"></td><td align="center" valign="top"><strong>Rooms</strong><br><img src="images/client/desktop/rooms.jpg" alt="desktop rooms" width="280"></td><td align="center" valign="top"><strong>Room detail</strong><br><img src="images/client/desktop/room-detail.jpg" alt="desktop room-detail" width="280"></td></tr>
  <tr><td align="center" valign="top"><strong>Booking</strong><br><img src="images/client/desktop/booking.jpg" alt="desktop booking" width="280"></td><td align="center" valign="top"><strong>Deposit payment</strong><br><img src="images/client/desktop/payment.jpg" alt="desktop payment" width="280"></td><td align="center" valign="top"><strong>My bookings</strong><br><img src="images/client/desktop/my-bookings.jpg" alt="desktop my-bookings" width="280"></td></tr>
  <tr><td align="center" valign="top"><strong>Booking detail</strong><br><img src="images/client/desktop/booking-detail.jpg" alt="desktop booking-detail" width="280"></td><td align="center" valign="top"><strong>Profile</strong><br><img src="images/client/desktop/profile.jpg" alt="desktop profile" width="280"></td><td align="center" valign="top"><strong>My reviews</strong><br><img src="images/client/desktop/my-reviews.jpg" alt="desktop my-reviews" width="280"></td></tr>
  <tr><td align="center" valign="top"><strong>Write / view review</strong><br><img src="images/client/desktop/review-detail.jpg" alt="desktop review-detail" width="280"></td><td align="center" valign="top"><strong>Sign in</strong><br><img src="images/client/desktop/login.jpg" alt="desktop login" width="280"></td><td align="center" valign="top"><strong>Register</strong><br><img src="images/client/desktop/register.jpg" alt="desktop register" width="280"></td></tr>
  <tr><td align="center" valign="top"><strong>Forgot password</strong><br><img src="images/client/desktop/forgot-password.jpg" alt="desktop forgot-password" width="280"></td><td align="center" valign="top"><strong>Reset password</strong><br><img src="images/client/desktop/reset-password.jpg" alt="desktop reset-password" width="280"></td><td align="center" valign="top"><strong>404</strong><br><img src="images/client/desktop/not-found.jpg" alt="desktop not-found" width="280"></td></tr>
</table>

### Tablet

<table>
  <tr><td align="center" valign="top"><strong>Home</strong><br><img src="images/client/tablet/home.jpg" alt="tablet home" width="160"></td><td align="center" valign="top"><strong>Rooms</strong><br><img src="images/client/tablet/rooms.jpg" alt="tablet rooms" width="160"></td><td align="center" valign="top"><strong>Room detail</strong><br><img src="images/client/tablet/room-detail.jpg" alt="tablet room-detail" width="160"></td><td align="center" valign="top"><strong>Booking</strong><br><img src="images/client/tablet/booking.jpg" alt="tablet booking" width="160"></td><td align="center" valign="top"><strong>Deposit payment</strong><br><img src="images/client/tablet/payment.jpg" alt="tablet payment" width="160"></td></tr>
  <tr><td align="center" valign="top"><strong>My bookings</strong><br><img src="images/client/tablet/my-bookings.jpg" alt="tablet my-bookings" width="160"></td><td align="center" valign="top"><strong>Booking detail</strong><br><img src="images/client/tablet/booking-detail.jpg" alt="tablet booking-detail" width="160"></td><td align="center" valign="top"><strong>Profile</strong><br><img src="images/client/tablet/profile.jpg" alt="tablet profile" width="160"></td><td align="center" valign="top"><strong>My reviews</strong><br><img src="images/client/tablet/my-reviews.jpg" alt="tablet my-reviews" width="160"></td><td align="center" valign="top"><strong>Write / view review</strong><br><img src="images/client/tablet/review-detail.jpg" alt="tablet review-detail" width="160"></td></tr>
  <tr><td align="center" valign="top"><strong>Sign in</strong><br><img src="images/client/tablet/login.jpg" alt="tablet login" width="160"></td><td align="center" valign="top"><strong>Register</strong><br><img src="images/client/tablet/register.jpg" alt="tablet register" width="160"></td><td align="center" valign="top"><strong>Forgot password</strong><br><img src="images/client/tablet/forgot-password.jpg" alt="tablet forgot-password" width="160"></td><td align="center" valign="top"><strong>Reset password</strong><br><img src="images/client/tablet/reset-password.jpg" alt="tablet reset-password" width="160"></td><td align="center" valign="top"><strong>404</strong><br><img src="images/client/tablet/not-found.jpg" alt="tablet not-found" width="160"></td></tr>
</table>

### Mobile

<table>
  <tr><td align="center" valign="top"><strong>Home</strong><br><img src="images/client/mobile/home.jpg" alt="mobile home" width="140"></td><td align="center" valign="top"><strong>Rooms</strong><br><img src="images/client/mobile/rooms.jpg" alt="mobile rooms" width="140"></td><td align="center" valign="top"><strong>Room detail</strong><br><img src="images/client/mobile/room-detail.jpg" alt="mobile room-detail" width="140"></td><td align="center" valign="top"><strong>Booking</strong><br><img src="images/client/mobile/booking.jpg" alt="mobile booking" width="140"></td><td align="center" valign="top"><strong>Deposit payment</strong><br><img src="images/client/mobile/payment.jpg" alt="mobile payment" width="140"></td></tr>
  <tr><td align="center" valign="top"><strong>My bookings</strong><br><img src="images/client/mobile/my-bookings.jpg" alt="mobile my-bookings" width="140"></td><td align="center" valign="top"><strong>Booking detail</strong><br><img src="images/client/mobile/booking-detail.jpg" alt="mobile booking-detail" width="140"></td><td align="center" valign="top"><strong>Profile</strong><br><img src="images/client/mobile/profile.jpg" alt="mobile profile" width="140"></td><td align="center" valign="top"><strong>My reviews</strong><br><img src="images/client/mobile/my-reviews.jpg" alt="mobile my-reviews" width="140"></td><td align="center" valign="top"><strong>Write / view review</strong><br><img src="images/client/mobile/review-detail.jpg" alt="mobile review-detail" width="140"></td></tr>
  <tr><td align="center" valign="top"><strong>Sign in</strong><br><img src="images/client/mobile/login.jpg" alt="mobile login" width="140"></td><td align="center" valign="top"><strong>Register</strong><br><img src="images/client/mobile/register.jpg" alt="mobile register" width="140"></td><td align="center" valign="top"><strong>Forgot password</strong><br><img src="images/client/mobile/forgot-password.jpg" alt="mobile forgot-password" width="140"></td><td align="center" valign="top"><strong>Reset password</strong><br><img src="images/client/mobile/reset-password.jpg" alt="mobile reset-password" width="140"></td><td align="center" valign="top"><strong>404</strong><br><img src="images/client/mobile/not-found.jpg" alt="mobile not-found" width="140"></td></tr>
</table>

## Product Areas

| Area | Main routes | Purpose |
| --- | --- | --- |
| Public hotel | `/`, `/search`, `/room-detail/:id` | Discover the hotel and find suitable rooms |
| Booking | `/booking`, `/payment` | Enter guest details, review pricing, and complete payment |
| Authentication | `/login`, `/register`, `/forgot-password`, `/reset-password` | Customer and staff account access |
| Customer account | `/account/profile`, `/account/bookings`, `/account/reviews` | Manage profile, reservations, and reviews |
| Front desk | `/manager/front-desk`, `/manager/bookings` | Handle daily arrivals, departures, and reservations |
| Hotel operations | `/manager/dashboard`, `/manager/rooms`, `/manager/room-types` | Monitor performance and manage inventory |
| Staff operations | `/manager/housekeeping-tasks`, `/manager/shifts`, `/manager/employees` | Coordinate housekeeping and staff schedules |
| Commercial tools | `/manager/promotions`, `/manager/services`, `/manager/reviews` | Manage offers, services, and guest-review visibility |

Protected routes redirect users to the workspace associated with their role. Unknown public and manager URLs use separate localized Not Found experiences.

## Tech Stack

### Core

- **React 19** and **TypeScript**
- **Vite** with the React SWC plugin
- **React Router** for nested public, customer, and manager routes

### Interface

- **Material UI** and **MUI Icons**
- **MUI X Date Pickers** with **Day.js**
- **Tailwind CSS** for layout utilities
- **Emotion** for MUI styling
- **Framer Motion** for restrained customer-facing motion
- **Recharts** for operational reporting

### Data and application state

- **TanStack React Query** for API state and mutations
- **Redux Toolkit**, **React Redux**, and **Redux Persist** for account/session state
- **Axios** with public and authenticated clients, token refresh, and role-aware redirects
- **i18next** and **react-i18next** for persisted Vietnamese/English localization

### Realtime and media

- **STOMP.js** over **SockJS** for backend notifications/events
- **Cloudinary upload configuration** for hotel imagery

This repository does not contain a database or backend implementation. It consumes a separate REST/WebSocket backend.

## Application Flow

```mermaid
flowchart LR
    Home[Hotel Home] --> Search[Search Rooms]
    Search --> Detail[Room Detail]
    Detail --> Booking[Guest & Stay Details]
    Booking --> Payment[Payment]
    Payment --> Account[My Bookings]
    Account --> Review[Stay Review]

    Login[Authentication] --> Role{User role}
    Role -->|Customer| Account
    Role -->|Receptionist| FrontDesk[Front Desk]
    Role -->|Housekeeping| Housekeeping[Housekeeping Tasks]
    Role -->|Admin| Operations[Operations Dashboard]
```

## Project Structure

```text
src/
├── assets/       # Hotel photography and shared images
├── components/   # Shared Client and Admin UI components
├── constant/     # API request/response models and internal constants
├── context/      # Feature-level React context
├── enums/        # Backend-compatible enum types
├── hooks/        # Shared form, authentication, snackbar, and socket hooks
├── i18n/         # i18next setup and VI/EN locale resources
├── layouts/      # Public, customer-account, and manager shells
├── pages/
│   ├── common/   # Public hotel, authentication, booking, and payment pages
│   ├── customer/ # Profile, booking history/details, and reviews
│   └── admin/    # Operations, inventory, staff, and commercial tools
├── routers/      # Nested routes and role-based route guards
├── services/     # Axios service layer grouped by guest/me/staff access
├── store/        # Redux Toolkit store and persisted account state
├── types/        # Shared TypeScript types
└── utils/        # Date, price, role, and formatting helpers
```

## Getting Started

### Prerequisites

- A recent Node.js release with npm
- The companion backend running at `http://localhost:3001`

The frontend currently sends REST requests to `http://localhost:3001/api` and connects to the STOMP/SockJS endpoint at `http://localhost:3001/api/ws`.

### Clone

```bash
git clone https://github.com/akhoa6204/frontend-hotel-management.git
cd frontend-hotel-management
```

### Install dependencies

```bash
npm install
```

### Environment

Cloudinary uploads are authorized by the backend. Configure these values on the
Spring Boot backend, not in Vite:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_ROOT_FOLDER=diamond-sea
```

Do not commit real credentials. All Vite environment variables are bundled into
the browser and must be treated as public configuration.

### Development

Start the backend first, then run:

```bash
npm run dev
```

Vite will print the local URL, normally `http://localhost:5173`.

### Production build

```bash
npm run build
```

Preview the generated build locally:

```bash
npm run preview
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Type-check the application and create a production build |
| `npm run preview` | Serve the production build locally |

## Backend Integration

The service layer is separated by access level:

- `services/guest` — public room, booking, payment, and review endpoints.
- `services/me` — authenticated customer profile, booking, and review endpoints.
- `services/staff` — bookings, rooms, room types, employees, housekeeping, shifts, promotions, services, invoices, payments, reviews, and reporting.

The API is [`backend-nodejs`](https://github.com/akhoa6204/backend-nodejs) (Express). Configure it with:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001/api` | REST base URL |
| `VITE_SOCKET_URL` | origin of `VITE_API_URL` | Socket.IO server (booking realtime, e.g. `room_inspected`) |

Authentication uses a persisted account state, bearer tokens, Axios interceptors, and a refresh flow. The backend remains the source of truth for permissions, booking status, availability, quotations, and payment verification.

## Personal Project

Diamond Sea is a personal portfolio project focused on combining a polished hotel-booking journey with practical day-to-day hotel operations. The UI, routing, localization, API integration, and role-aware workflows in this repository are implemented as one cohesive frontend application.

---

Built by [Anh Khoa](https://github.com/akhoa6204).
