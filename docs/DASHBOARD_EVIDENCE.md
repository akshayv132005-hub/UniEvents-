# Dashboard phase evidence: Student, Club Admin and Super Admin dashboards

A checklist for capturing the evidence for the report. Tick each item as you capture it.

Repository: https://github.com/akshayv132005-hub/UniEvents-

## How to run

1. `npm install` in the repository root (Node.js 22+).
2. `server/.env` must exist (see `README.md`). The dashboards themselves use mock data, but logging in uses the real auth API.
3. `npm run dev`. Client: http://localhost:5173. API: http://localhost:5000.

Demo accounts (log in at http://localhost:5173/#/login):

| Role | Email | Password | Where to sign in | Lands on |
| --- | --- | --- | --- | --- |
| Student | `student@unievent.lk` | `Student@123` | Student tab | http://localhost:5173/#/student |
| Club Admin | `club@unievent.lk` | `Club@1234` | Club Admin tab | http://localhost:5173/#/club |
| Super Admin | `admin@unievent.lk` | `Admin@1234` | "Platform admin? Sign in here" | http://localhost:5173/#/super |

Tips:

- All numbers and lists are sample data (the top bar shows a **Sample data** chip). The name, initials and role come from the logged-in account.
- Mock changes (cancel, approve, reject, upload) last until you reload the page. Reload to start again from the sample data.
- Pay Later deadlines are set relative to when the page loads, so the countdowns always show time left.
- For phone and tablet shots, use Chrome DevTools, device toolbar (Ctrl+Shift+M), and set the width to 375 or 768.

## 1. GitHub commit history

- [ ] Screenshot https://github.com/akshayv132005-hub/UniEvents-/commits/main showing the dashboard commits (from `refactor(client): extract shared UI helpers into ui.tsx` to `docs: add dashboard evidence guide`).
- [ ] Screenshot https://github.com/akshayv132005-hub/UniEvents-/tags showing `dashboard-v0.2` (and the earlier `interim-v0.1`).

## 2. Source code

Line numbers refer to tag `dashboard-v0.2` (on GitHub, open the file at that tag and select the lines).

| # | File | Lines | What it shows |
| --- | --- | --- | --- |
| 2a | `client/src/dashboard/DashboardLayout.tsx` | 547-710 | The shared shell: skip link, sidebar with real hash links and active state, mobile drawer, top bar with breadcrumb, Sample data chip, bell and avatar menu |
| 2b | `client/src/dashboard/DashboardLayout.tsx` | 51-158 | Live clock that pauses when the tab is hidden, the countdown with coarse screen-reader updates, and the focus trap (Esc closes, focus returns) |
| 2c | `client/src/dashboard/StudentDashboard.tsx` | 37-57 | Booking rules: unpaid Pay Later expires at the deadline, a submitted receipt never expires |
| 2d | `client/src/dashboard/StudentDashboard.tsx` | 239-245 | Cancel rules: Pending or free Confirmed before the event; paid bookings cannot be cancelled |
| 2e | `client/src/dashboard/StudentDashboard.tsx` | 375-465 | Booking card: "Time left to pay" countdown, bank details, Awaiting verification note, cancel and no-refund messages |
| 2f | `client/src/dashboard/StudentDashboard.tsx` | 281-298 and 501-584 | Proof upload: state change to Awaiting verification, and the modal with type check, 5 MB limit and preview |
| 2g | `client/src/dashboard/ClubDashboard.tsx` | 10-37 | Chart.js setup: registered components, brand colours, reduced motion, fixed-height responsive charts |
| 2h | `client/src/dashboard/ClubDashboard.tsx` | 140-228 | The three charts (line, bar, doughnut) with text summaries |
| 2i | `client/src/App.tsx` | 975-1050 | Sub-routes and the role guard (`redirectFor` and the redirect effect using `location.replace`) |
| 2j | `client/src/dashboard/mockData.ts` | 8-129 | Typed models: EventSummary, Booking, Ticket, PaymentReceipt, OrganizerRequest, Transaction, Payout, Notification, Activity |

## 3. Student UI (log in as the Student)

| # | Screen | URL and steps |
| --- | --- | --- |
| 3a | Overview | http://localhost:5173/#/student (greeting, Next event countdown, 4 stat cards, latest bookings, notifications, Recommended for you) |
| 3b | My bookings, Green | http://localhost:5173/#/student/bookings, "Intro to Cloud Computing Workshop" (Confirmed, **View ticket**) |
| 3c | Yellow with countdown | Same page, "Colours of Campus Cultural Night" (Payment pending, "Time left to pay", bank details with **Copy**) |
| 3d | Awaiting verification | Same page, "Inter-University Debate Championship" (deadline already passed but still Yellow because a receipt was submitted) |
| 3e | Red | Same page, **Cancelled or Expired** tab ("Payment window ended" and "Cancelled by you") |
| 3f | Proof upload modal | On 3c click **Upload payment proof**, choose a JPG or PNG under 5 MB to show the preview. Optional: choose a .txt file to show the type error. Submit and the card turns to Awaiting verification |
| 3g | Cancel dialog | "AI in Healthcare Seminar" (free, Confirmed), click **Cancel booking** |
| 3h | Paid booking, no cancel | "Intro to Cloud Computing Workshop": no Cancel button, note "Paid bookings can't be cancelled online. Contact the organizer." |
| 3i | My tickets | http://localhost:5173/#/student/tickets (demo QR with its label, **Download**, "Checked in" on past events) |

## 4. Club Admin UI (log in as the Club Admin)

| # | Screen | URL and steps |
| --- | --- | --- |
| 4a | Overview with charts | http://localhost:5173/#/club (5 stat cards, line, bar and doughnut charts with summaries) |
| 4b | Pending receipts | Scroll to **Pending receipts** on the overview (time left, Approve and Reject) |
| 4c | Reject with reason | Click **Reject** on a receipt, then **Reject receipt** with the reason empty to show the required-reason error |
| 4d | Payment verification | http://localhost:5173/#/club/payments (Pending tab), then click a slip to enlarge it, then **Approve** one and open the **Approved** tab |

## 5. Super Admin UI (log in as the Super Admin)

| # | Screen | URL and steps |
| --- | --- | --- |
| 5a | Overview with charts | http://localhost:5173/#/super (stat cards, revenue and commission chart, top universities chart, pending approvals, transactions, weekly payouts, activity) |
| 5b | Approvals with drawer | http://localhost:5173/#/super/approvals, click **View** on a request |
| 5c | Reject dialog | In the drawer click **Reject** (reason required), confirm, and the result shows inline in the drawer |

## 6. Responsive and states

| # | Screen | URL and steps |
| --- | --- | --- |
| 6a | Mobile drawer (375 px) | DevTools device toolbar at 375 px on http://localhost:5173/#/student, tap the menu button (top left) |
| 6b | Loading skeleton | Open DevTools, Sources tab. Reload http://localhost:5173/#/club and press F8 (pause) straight away to freeze the skeleton, take the screenshot, then press F8 again |
| 6c | Empty state | http://localhost:5173/#/student/bookings, type `zzz` in the search ("No bookings match your search" with **Clear search and filters**) |
| 6d | Error state with retry | Open http://localhost:5173/#/student/bookings?demo=error and reload the page ("We couldn't load this page", **Try again**) |
| 6e | Coming in the next phase | http://localhost:5173/#/club/analytics (or any sidebar item marked "Soon") |
| 6f | Role guard, wrong role | Logged in as the Student, open http://localhost:5173/#/club (redirected to the student dashboard with a toast) |
| 6g | Role guard, logged out | Click **Log out** (you land on the home page), then open http://localhost:5173/#/super (redirected to the login page with a toast) |

## What was implemented in this phase (for the report)

1. Built the dashboard frontend for the three roles (Student, Club Admin, Super Admin) on a shared layout with a navy sidebar, a top bar and a focus-trapped mobile drawer, using typed mock data shaped like the real database.
2. Extended the hash router with sub-pages (for example `#/student/bookings`) and added a client-side role guard that sends logged-out visitors to login and other roles to their own dashboard.
3. Student: overview with a live next-event countdown, My bookings with status filters and search, Pay Later countdown, bank details and payment-proof upload, cancel rules, and My tickets with a demo QR.
4. Club Admin: overview with Chart.js line, bar and doughnut charts, pending receipts, and a Payment verification page to approve or reject receipts with a required reason.
5. Super Admin: overview with revenue, commission and university charts, transactions and weekly payouts, and an Organizer approvals page with a detail drawer.
6. Accessibility and UX: text of at least 12 px, keyboard-operable dialogs, a skip link, aria-live toasts, loading, empty and error states, reduced-motion support, and layouts checked at 375, 768 and 1280 px.
