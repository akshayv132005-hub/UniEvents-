// Student dashboard: Overview, My bookings, My tickets, Notifications and Profile.
import { ReactNode, useState } from "react"
import { Button, Field, Icon, IconName, Navigate, Stat, StatusBadge, Tone, useAuth } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout, {
  Countdown,
  ErrorState,
  LoadingView,
  colomboHour,
  formatDate,
  formatPrice,
  formatTime,
  formatToday,
  initials,
  timeAgo,
  useMockLoad,
  useNow,
} from "./DashboardLayout"
import {
  Booking,
  EVENTS,
  EventSummary,
  Notification,
  STUDENT_BOOKINGS,
  STUDENT_NOTIFICATIONS,
  STUDENT_TICKETS,
  Ticket,
  eventById,
} from "./mockData"

// ---------- booking rules ----------

// A Pay Later booking that is still unpaid when its deadline passes is shown as expired.
// A booking with a submitted receipt is never auto-expired: it waits for the organizer.
export function effectiveStatus(b: Booking, now: number): Booking["status"] {
  if (b.status === "pending" && b.paymentStatus === "unpaid" && b.paymentDeadline && new Date(b.paymentDeadline).getTime() <= now)
    return "expired"
  return b.status
}

type StatusView = { tone: Tone; label: string; group: "confirmed" | "pending" | "closed" }

export function statusView(b: Booking, now: number): StatusView {
  const status = effectiveStatus(b, now)
  if (status === "confirmed") return { tone: "green", label: "Confirmed", group: "confirmed" }
  if (status === "pending")
    return b.paymentStatus === "awaiting_verification"
      ? { tone: "yellow", label: "Awaiting verification", group: "pending" }
      : { tone: "yellow", label: "Payment pending", group: "pending" }
  return { tone: "red", label: status === "expired" ? "Expired" : "Cancelled", group: "closed" }
}

const eventStart = (b: Booking) => new Date(eventById(b.eventId).startDate).getTime()

function DateTile({ iso }: { iso: string }) {
  const [day, month] = formatDate(iso).split(" ")
  return (
    <span className="date-tile-sm" aria-hidden="true">
      <strong>{day}</strong>
      {month}
    </span>
  )
}

const NOTIFICATION_ICON: Record<Notification["type"], IconName> = { booking: "ticket", payment: "wallet", reminder: "clock", system: "info" }

// ---------- Overview ----------

function Overview({
  bookings,
  tickets,
  notifications,
  navigate,
}: {
  bookings: Booking[]
  tickets: Ticket[]
  notifications: Notification[]
  navigate: Navigate
}) {
  const { session } = useAuth()
  const now = useNow()
  const { state, retry } = useMockLoad("student-overview")
  if (state === "loading") return <LoadingView />
  if (state === "error") return <ErrorState onRetry={retry} />

  const firstName = session?.user.name.split(" ")[0] ?? "there"
  const hour = colomboHour(now)
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const upcoming = bookings.filter((b) => eventStart(b) > now && statusView(b, now).group !== "closed")
  const confirmedUpcoming = upcoming.filter((b) => effectiveStatus(b, now) === "confirmed")
  const paymentPending = upcoming.filter((b) => effectiveStatus(b, now) === "pending")
  const attended = tickets.filter((t) => t.checkedInAt).length
  const next = [...confirmedUpcoming].sort((a, b) => eventStart(a) - eventStart(b))[0]
  const nextEvent = next && eventById(next.eventId)
  const latest = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4)

  // "Recommended for you": upcoming events in categories the student has booked before.
  const bookedIds = new Set(bookings.map((b) => b.eventId))
  const likedCategories = new Set(bookings.map((b) => eventById(b.eventId).category))
  const recommended = EVENTS.filter(
    (e) => !bookedIds.has(e._id) && likedCategories.has(e.category) && new Date(e.startDate).getTime() > now,
  )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3)

  return (
    <div className="view">
      <div className="dash-title">
        <div>
          <span className="eyebrow">{formatToday(now)}</span>
          <h2>
            {greeting}, {firstName}.
          </h2>
          <p>Here's what's coming up in your campus world.</p>
        </div>
        <Button icon="search" onClick={() => navigate("explore")}>
          Explore events
        </Button>
      </div>

      <div className="overview-top">
        {nextEvent ? (
          <section className="next-event" aria-labelledby="next-event-title">
            <span className="next-label">Your next event</span>
            <h3 id="next-event-title">{nextEvent.title}</h3>
            <p>
              <Icon name="calendar" size={16} /> {formatDate(nextEvent.startDate)} · {formatTime(nextEvent.startDate)}
            </p>
            <p>
              <Icon name="pin" size={16} /> {nextEvent.venue}
            </p>
            <div className="next-foot">
              <Countdown to={nextEvent.startDate} now={now} prefix="Starts in" endedText="Happening now" />
              <button className="btn btn-light" onClick={() => navigate("student/tickets")}>
                <Icon name="qr" size={16} /> View ticket
              </button>
            </div>
          </section>
        ) : (
          <section className="next-event empty">
            <span className="next-label">Your next event</span>
            <h3>No confirmed events coming up</h3>
            <p>Find something worth showing up for.</p>
            <button className="btn btn-light" onClick={() => navigate("explore")}>
              Explore events
            </button>
          </section>
        )}
        <div className="stats stats-2x2">
          <Stat icon="calendar" label="Upcoming" value={String(upcoming.length)} note="Booked events ahead" />
          <Stat icon="check" label="Confirmed" value={String(confirmedUpcoming.length)} note="Tickets ready" />
          <Stat icon="wallet" label="Payment pending" value={String(paymentPending.length)} note="Pay Later or awaiting check" />
          <Stat icon="ticket" label="Attended" value={String(attended)} note="Checked in at the door" />
        </div>
      </div>

      <div className="dash-grid">
        <section className="panel" aria-labelledby="latest-bookings">
          <div className="panel-head">
            <h2 id="latest-bookings">Latest bookings</h2>
            <button onClick={() => navigate("student/bookings")}>View all bookings</button>
          </div>
          <ul className="row-list">
            {latest.map((b) => {
              const e = eventById(b.eventId)
              const view = statusView(b, now)
              return (
                <li key={b._id} className="row-item">
                  <DateTile iso={e.startDate} />
                  <div className="row-main">
                    <strong>{e.title}</strong>
                    <span>
                      {formatDate(e.startDate)} · {e.universityName}
                    </span>
                  </div>
                  <StatusBadge tone={view.tone}>{view.label}</StatusBadge>
                </li>
              )
            })}
          </ul>
        </section>
        <aside className="panel" aria-labelledby="overview-notifications">
          <div className="panel-head">
            <h2 id="overview-notifications">Notifications</h2>
            <button onClick={() => navigate("student/notifications")}>View all</button>
          </div>
          <ul className="notif-list compact">
            {notifications.slice(0, 3).map((n) => (
              <li key={n._id} className={n.read ? "" : "unread"}>
                <span className="notif-icon">
                  <Icon name={NOTIFICATION_ICON[n.type]} size={16} />
                </span>
                <div>
                  <strong>
                    {n.title}
                    {!n.read && <span className="sr-only"> (unread)</span>}
                  </strong>
                  <p>{n.message}</p>
                  <small>{timeAgo(n.createdAt, now)}</small>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <section className="panel" aria-labelledby="recommended">
        <div className="panel-head">
          <h2 id="recommended">Recommended for you</h2>
          <span className="panel-note">Based on the categories you've booked</span>
        </div>
        <div className="rec-grid">
          {recommended.map((e) => (
            <RecommendedCard key={e._id} event={e} navigate={navigate} />
          ))}
        </div>
      </section>
    </div>
  )
}

function RecommendedCard({ event, navigate }: { event: EventSummary; navigate: Navigate }) {
  const left = event.capacity - event.registeredCount
  return (
    <article className="rec-card">
      <span className="badge badge-blue rec-cat">{event.category}</span>
      <h3>{event.title}</h3>
      <p>
        <Icon name="calendar" size={15} /> {formatDate(event.startDate)} · {formatTime(event.startDate)}
      </p>
      <p>
        <Icon name="pin" size={15} /> {event.universityName}
      </p>
      <div className="rec-foot">
        <strong>{formatPrice(event.price)}</strong>
        <small>{left} places left</small>
      </div>
      <Button variant="secondary" full onClick={() => navigate("event")}>
        View event
      </Button>
    </article>
  )
}

// Figma profile page, kept working inside the new layout.
function Profile() {
  const { session, logout } = useAuth()
  const name = session?.user.name ?? ""
  const [saved, setSaved] = useState(false)
  return (
    <div className="view">
      <div className="dash-title">
        <div>
          <span className="eyebrow">Account</span>
          <h2>Profile & settings</h2>
          <p>Keep your information and preferences up to date.</p>
        </div>
      </div>
      <div className="settings-grid">
        <section className="panel">
          <h2>Profile information</h2>
          <div className="profile-upload">
            <span className="avatar large">{initials(name)}</span>
            <Button variant="secondary">Change photo</Button>
          </div>
          <div className="form-grid">
            <Field label="Full name" placeholder={name} />
            <Field label="Student ID" placeholder="2023/ICT/104" />
            <Field label="University email" placeholder={session?.user.email} />
            <Field label="University" placeholder="University of Colombo" />
          </div>
          {saved && (
            <p className="form-success">
              <Icon name="check" />
              Profile changes saved.
            </p>
          )}
          <Button onClick={() => setSaved(true)}>Save changes</Button>
        </section>
        <aside>
          <section className="panel">
            <h2>Change password</h2>
            <Field
              label="Current password"
              type="password"
              placeholder="••••••••"
            />
            <Field
              label="New password"
              type="password"
              placeholder="At least 8 characters"
            />
            <Button variant="secondary">Update password</Button>
          </section>
          <section className="panel">
            <h2>Notifications</h2>
            <label className="toggle-row">
              <span>
                <strong>Event reminders</strong>
                <small>Before your registered events</small>
              </span>
              <input type="checkbox" defaultChecked />
            </label>
            <label className="toggle-row">
              <span>
                <strong>Club updates</strong>
                <small>News from followed clubs</small>
              </span>
              <input type="checkbox" defaultChecked />
            </label>
            <Button
              variant="danger"
              icon="logout"
              onClick={logout}
            >
              Log out
            </Button>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default function StudentDashboard({ sub, navigate }: { sub: string; navigate: Navigate }) {
  // Mock state lives here so it survives switching between sub-views.
  const [bookings] = useState<Booking[]>(STUDENT_BOOKINGS)
  const [tickets] = useState<Ticket[]>(STUDENT_TICKETS)
  const [notifications, setNotifications] = useState<Notification[]>(STUDENT_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  let view: ReactNode
  if (sub === "") view = <Overview bookings={bookings} tickets={tickets} notifications={notifications} navigate={navigate} />
  else if (sub === "profile") view = <Profile />
  else view = <ComingSoon kind="student" sub={sub} navigate={navigate} />

  return (
    <DashboardLayout kind="student" sub={sub} navigate={navigate} notifications={notifications} onMarkAllRead={markAllRead}>
      {view}
    </DashboardLayout>
  )
}
