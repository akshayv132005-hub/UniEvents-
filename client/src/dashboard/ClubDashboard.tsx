// Club Admin dashboard: Overview (with Chart.js charts), Payment verification and the Create event page.
import { ReactNode, useState } from "react"
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip } from "chart.js"
import { Bar, Doughnut, Line } from "react-chartjs-2"
import { Button, Field, Icon, Navigate, Stat, StatusBadge, toast, useAuth } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout, { ConfirmDialog, ErrorState, LoadingView, formatDate, formatDuration, formatLKR, useMockLoad, useNow } from "./DashboardLayout"
import { CLUB, CLUB_ATTENDANCE, CLUB_EVENTS, CLUB_NOTIFICATIONS, CLUB_RECEIPTS, CLUB_REGISTRATIONS_WEEKLY, Notification, PaymentReceipt } from "./mockData"

// ---------- Chart.js setup (shared with the Super Admin dashboard) ----------

// Register only the pieces we use (tree-shaken build).
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend)
ChartJS.defaults.font.family = "'DM Sans', sans-serif"
ChartJS.defaults.font.size = 13
ChartJS.defaults.color = "#44526a"

// Brand blue and violet with a pink accent. All three keep at least 3:1 contrast on white.
export const CHART_COLORS = { blue: "#2f61d6", violet: "#7c5cf0", pink: "#d45bc3", grid: "#e3e9f2" }

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function chartOptions(extra: { legend?: boolean; money?: boolean } = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false, // the wrapper sets the height, so charts never widen the grid
    animation: reducedMotion() ? (false as const) : { duration: 500 },
    plugins: {
      legend: { display: !!extra.legend, position: "bottom" as const, labels: { boxWidth: 12, boxHeight: 12, padding: 16 } },
      tooltip: extra.money ? { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => `${c.dataset.label}: ${formatLKR(c.parsed.y ?? 0)}` } } : {},
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: CHART_COLORS.grid }, ticks: { precision: 0 } },
    },
  }
}

// ---------- receipts ----------

// Time left until the student's payment deadline. A receipt that was submitted is never auto-expired.
export function deadlineText(r: PaymentReceipt, now: number) {
  const left = new Date(r.paymentDeadline).getTime() - now
  if (left > 0) return `${formatDuration(left).replace(/ \d+s$/, "")} left`
  return "Deadline passed (sent in time)"
}

const clubEvent = (id: string) => CLUB_EVENTS.find((e) => e._id === id)!

type ReceiptActions = { approve: (r: PaymentReceipt) => void; reject: (r: PaymentReceipt) => void }

function ReceiptTable({ receipts, now, actions }: { receipts: PaymentReceipt[]; now: number; actions: ReceiptActions }) {
  return (
    <table className="dtable">
      <thead>
        <tr>
          <th scope="col">Student</th>
          <th scope="col">Event</th>
          <th scope="col">Amount</th>
          <th scope="col">Time left</th>
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {receipts.map((r) => (
          <tr key={r._id}>
            <td data-label="Student">
              <strong>{r.studentName}</strong>
              <small>{r.universityName}</small>
            </td>
            <td data-label="Event">{clubEvent(r.eventId).title}</td>
            <td data-label="Amount">{formatLKR(r.amount)}</td>
            <td data-label="Time left">
              <span className={new Date(r.paymentDeadline).getTime() <= now ? "muted-text" : ""}>{deadlineText(r, now)}</span>
            </td>
            <td className="row-actions">
              <Button variant="secondary" icon="check" onClick={() => actions.approve(r)} ariaLabel={`Approve payment from ${r.studentName}`}>
                Approve
              </Button>
              <Button variant="danger" icon="x" onClick={() => actions.reject(r)} ariaLabel={`Reject payment from ${r.studentName}`}>
                Reject
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ---------- Overview ----------

function Overview({ receipts, actions, navigate }: { receipts: PaymentReceipt[]; actions: ReceiptActions; navigate: Navigate }) {
  const { session } = useAuth()
  const now = useNow(30_000)
  const { state, retry } = useMockLoad("club-overview")
  if (state === "loading") return <LoadingView />
  if (state === "error") return <ErrorState onRetry={retry} />

  const pending = receipts.filter((r) => r.status === "pending")
  const registrations = CLUB_EVENTS.reduce((sum, e) => sum + e.registeredCount, 0)
  const paidEvents = CLUB_EVENTS.filter((e) => e.price > 0)
  // Bookings whose receipt is still being checked are registered but not yet sold or counted as revenue.
  const ticketsSold = paidEvents.reduce((sum, e) => sum + e.registeredCount, 0) - pending.length
  const revenue = paidEvents.reduce((sum, e) => sum + e.registeredCount * e.price, 0) - pending.reduce((sum, r) => sum + r.amount, 0)
  const published = CLUB_EVENTS.filter((e) => e.status === "published").length
  const firstName = session?.user.name.split(" ")[0] ?? "there"

  const weekly = CLUB_REGISTRATIONS_WEEKLY
  const best = weekly.reduce((a, b) => (b.count > a.count ? b : a))
  const listed = CLUB_EVENTS.filter((e) => e.status !== "draft")
  const att = CLUB_ATTENDANCE
  const attRate = Math.round((att.attended / (att.attended + att.noShow)) * 100)

  return (
    <div className="view">
      <div className="dash-title">
        <div>
          <span className="eyebrow">
            {CLUB.name} · {CLUB.universityName}
          </span>
          <h2>Welcome back, {firstName}.</h2>
          <p>Your events, registrations and payments at a glance.</p>
        </div>
        <Button icon="plus" onClick={() => navigate("club/create")}>
          Create event
        </Button>
      </div>

      <div className="stats stats-5">
        <Stat icon="calendar" label="Events" value={String(CLUB_EVENTS.length)} note={`${published} published, 1 draft`} />
        <Stat icon="users" label="Registrations" value={registrations.toLocaleString("en-US")} note="Across all events" />
        <Stat icon="ticket" label="Tickets sold" value={ticketsSold.toLocaleString("en-US")} note="Paid and confirmed" />
        <Stat icon="wallet" label="Revenue" value={formatLKR(revenue)} note="Before 5% platform fee" />
        <Stat icon="receipt" label="Receipts to verify" value={String(pending.length)} note="Pay Later bank transfers" />
      </div>

      <div className="chart-grid">
        <section className="panel" aria-labelledby="chart-reg-time">
          <div className="panel-head">
            <h2 id="chart-reg-time">Registrations over time</h2>
            <span className="panel-note">Last 8 weeks</span>
          </div>
          <div className="chart-box">
            <Line
              role="img"
              aria-label={`Line chart of weekly registrations, from ${weekly[0].count} to ${weekly[weekly.length - 1].count}`}
              options={chartOptions()}
              data={{
                labels: weekly.map((w) => w.week),
                datasets: [
                  {
                    label: "Registrations",
                    data: weekly.map((w) => w.count),
                    borderColor: CHART_COLORS.blue,
                    backgroundColor: "rgba(47,97,214,.12)",
                    pointBackgroundColor: CHART_COLORS.violet,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.35,
                  },
                ],
              }}
            />
          </div>
          <p className="chart-summary">
            Registrations grew from {weekly[0].count} a week in mid-October to a peak of {best.count} in the week of {best.week}.
          </p>
        </section>
        <section className="panel" aria-labelledby="chart-reg-event">
          <div className="panel-head">
            <h2 id="chart-reg-event">Registrations per event</h2>
          </div>
          <div className="chart-box">
            <Bar
              role="img"
              aria-label="Bar chart of registrations per event compared with capacity"
              options={{ ...chartOptions({ legend: true }), indexAxis: "y" as const, scales: { x: { beginAtZero: true, grid: { color: CHART_COLORS.grid } }, y: { grid: { display: false } } } }}
              data={{
                labels: listed.map((e) => (e.title.length > 22 ? `${e.title.slice(0, 20)}…` : e.title)),
                datasets: [
                  { label: "Registered", data: listed.map((e) => e.registeredCount), backgroundColor: CHART_COLORS.blue, borderRadius: 4 },
                  { label: "Capacity", data: listed.map((e) => e.capacity), backgroundColor: "rgba(124,92,240,.35)", borderColor: CHART_COLORS.violet, borderWidth: 1, borderRadius: 4 },
                ],
              }}
            />
          </div>
          <p className="chart-summary">
            {listed.map((e) => `${e.title}: ${e.registeredCount} of ${e.capacity}`).join(". ")}.
          </p>
        </section>
      </div>

      <div className="dash-grid wide-side">
        <section className="panel" aria-labelledby="pending-receipts">
          <div className="panel-head">
            <h2 id="pending-receipts">Pending receipts</h2>
            <button onClick={() => navigate("club/payments")}>Open payment verification</button>
          </div>
          {pending.length ? (
            <ReceiptTable receipts={pending} now={now} actions={actions} />
          ) : (
            <p className="all-clear">
              <Icon name="check" size={18} /> All receipts are verified. Nice work.
            </p>
          )}
        </section>
        <section className="panel" aria-labelledby="chart-attendance">
          <div className="panel-head">
            <h2 id="chart-attendance">Attendance vs no-show</h2>
          </div>
          <div className="chart-box donut">
            <Doughnut
              role="img"
              aria-label={`Doughnut chart: ${att.attended} attended, ${att.noShow} did not show`}
              options={{ responsive: true, maintainAspectRatio: false, cutout: "62%", animation: reducedMotion() ? false : { duration: 500 }, plugins: { legend: { position: "bottom", labels: { boxWidth: 12, boxHeight: 12, padding: 16 } } } }}
              data={{
                labels: ["Attended", "No-show"],
                datasets: [{ data: [att.attended, att.noShow], backgroundColor: [CHART_COLORS.blue, CHART_COLORS.pink], borderColor: "#fff", borderWidth: 3 }],
              }}
            />
          </div>
          <p className="chart-summary">
            {att.eventTitle}: {att.attended} attended and {att.noShow} did not show ({attRate}% attendance).
          </p>
        </section>
      </div>

      <div className="dash-grid wide-side">
        <section className="panel" aria-labelledby="my-events">
          <div className="panel-head">
            <h2 id="my-events">My events</h2>
            <button onClick={() => navigate("club/events")}>Manage events</button>
          </div>
          <ul className="event-list">
            {CLUB_EVENTS.map((e) => {
              const pct = Math.round((e.registeredCount / e.capacity) * 100)
              return (
                <li key={e._id}>
                  <div className="event-list-main">
                    <strong>{e.title}</strong>
                    <span>
                      {formatDate(e.startDate)} · {e.price ? formatLKR(e.price) : "Free"}
                    </span>
                    <div className="event-badges">
                      <StatusBadge tone={e.visibility === "public" ? "blue" : "grey"}>{e.visibility === "public" ? "Public" : "Private"}</StatusBadge>
                      <StatusBadge tone={e.status === "published" ? "green" : e.status === "completed" ? "grey" : "yellow"}>
                        {e.status[0].toUpperCase() + e.status.slice(1)}
                      </StatusBadge>
                    </div>
                  </div>
                  <div className="capacity">
                    <span>
                      <strong>{e.registeredCount}</strong> / {e.capacity}
                    </span>
                    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={e.capacity} aria-valuenow={e.registeredCount} aria-label={`${e.title} capacity`}>
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
        <div className="side-stack">
          <section className="panel scan-card" aria-labelledby="scan-qr">
            <span className="coming-icon small">
              <Icon name="qr" size={22} />
            </span>
            <h2 id="scan-qr">Scan QR at the door</h2>
            <p>Check students in by scanning their ticket QR code.</p>
            <Button full icon="qr" disabled>
              Available in a later phase
            </Button>
          </section>
          <section className="panel" aria-labelledby="message-box">
            <h2 id="message-box">Message participants</h2>
            <form className="message-form" onSubmit={(e) => e.preventDefault()}>
              <label className="field">
                <span>Event</span>
                <select defaultValue={CLUB_EVENTS[1]._id}>
                  {listed.map((e) => (
                    <option key={e._id} value={e._id}>
                      {e.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Message</span>
                <textarea rows={3} placeholder="e.g. Doors open at 8:30 AM. Bring your student ID." />
              </label>
              <Button type="submit" icon="message" full disabled>
                Sending is available in a later phase
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}

// Figma event editor, kept working inside the new layout (UI only, nothing is saved).
function EventEditor({ navigate }: { navigate: Navigate }) {
  const [published, setPublished] = useState(false)
  return (
    <div className="view">
      <button className="back" onClick={() => navigate("club")}>
        <Icon name="arrow" />
        Back to events
      </button>
      <div className="dash-title">
        <div>
          <span className="eyebrow">Event workspace</span>
          <h2>Create a new event</h2>
          <p>Add the details students need to discover and register.</p>
        </div>
        <div className="button-row">
          <Button variant="secondary">Save draft</Button>
          <Button onClick={() => setPublished(true)}>Publish event</Button>
        </div>
      </div>
      {published && (
        <div className="success-banner">
          <Icon name="check" />
          Event published successfully. It is now visible in Explore Events.
        </div>
      )}
      <div className="editor-layout">
        <form className="panel editor-form">
          <h2>Event information</h2>
          <Field
            label="Event title"
            placeholder="e.g. Campus Innovation Summit 2025"
          />
          <label className="field">
            <span>Event description</span>
            <textarea
              rows={6}
              placeholder="Tell students what makes this event worth attending..."
            />
          </label>
          <label className="field">
            <span>Event image</span>
            <div className="upload">
              <Icon name="plus" />
              <strong>Upload event cover</strong>
              <small>PNG or JPG · Recommended 1600 × 900</small>
            </div>
          </label>
          <div className="form-grid">
            <label className="field">
              <span>Category</span>
              <select>
                <option>Workshops</option>
                <option>Seminars</option>
                <option>Sports</option>
                <option>Cultural</option>
              </select>
            </label>
            <Field label="Venue" placeholder="Main Auditorium" />
            <Field label="Date" type="date" />
            <Field label="Start time" type="time" />
            <Field label="Registration deadline" type="date" />
          </div>
          <h2>Tickets</h2>
          <div className="ticket-builder">
            <Field label="Ticket name" placeholder="Student pass" />
            <Field label="Price (LKR)" type="number" placeholder="1500" />
            <Field label="Quantity" type="number" placeholder="120" />
            <Button variant="ghost">Remove</Button>
          </div>
          <Button variant="secondary" icon="plus">
            Add ticket type
          </Button>
        </form>
        <aside className="panel preview-card">
          <span className="eyebrow">Live preview</span>
          <div className="preview-image">
            <Icon name="plus" />
            <small>Event cover</small>
          </div>
          <h2>Your event title</h2>
          <p>Your event summary will appear here as you add details.</p>
          <div className="detail-row">
            <Icon name="calendar" />
            <span>Date and time</span>
          </div>
          <div className="detail-row">
            <Icon name="pin" />
            <span>Venue</span>
          </div>
          <Button full>Register now</Button>
        </aside>
      </div>
    </div>
  )
}

export default function ClubDashboard({ sub, navigate }: { sub: string; navigate: Navigate }) {
  // Mock state lives here so it survives switching between sub-views.
  const [receipts, setReceipts] = useState<PaymentReceipt[]>(CLUB_RECEIPTS)
  const [rejecting, setRejecting] = useState<PaymentReceipt | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>(CLUB_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  const review = (r: PaymentReceipt, status: "approved" | "rejected", rejectionReason?: string) =>
    setReceipts((list) => list.map((x) => (x._id === r._id ? { ...x, status, rejectionReason, reviewedAt: new Date().toISOString() } : x)))
  const actions: ReceiptActions = {
    approve: (r) => {
      review(r, "approved")
      toast(`Payment from ${r.studentName} approved. Their booking is now confirmed.`)
    },
    reject: (r) => setRejecting(r),
  }

  let view: ReactNode
  if (sub === "") view = <Overview receipts={receipts} actions={actions} navigate={navigate} />
  else if (sub === "create") view = <EventEditor navigate={navigate} />
  else view = <ComingSoon kind="club" sub={sub} navigate={navigate} />

  const pendingCount = receipts.filter((r) => r.status === "pending").length
  return (
    <DashboardLayout
      kind="club"
      sub={sub}
      navigate={navigate}
      notifications={notifications}
      onMarkAllRead={markAllRead}
      navBadges={{ payments: pendingCount }}
    >
      {view}
      {rejecting && (
        <ConfirmDialog
          title="Reject this receipt?"
          message={
            <p>
              {rejecting.studentName} · {clubEvent(rejecting.eventId).title} · {formatLKR(rejecting.amount)}. The student will see your reason and can upload a
              new receipt.
            </p>
          }
          confirmLabel="Reject receipt"
          reasonLabel="Reason for rejecting"
          onCancel={() => setRejecting(null)}
          onConfirm={(reason) => {
            review(rejecting, "rejected", reason)
            toast(`Receipt from ${rejecting.studentName} rejected. They'll be asked to upload a new one.`)
            setRejecting(null)
          }}
        />
      )}
    </DashboardLayout>
  )
}
