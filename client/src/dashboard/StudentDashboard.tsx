// Student dashboard: Overview, My bookings, My tickets, Notifications and Profile.
import { ReactNode, useEffect, useId, useState } from "react"
import { Button, Field, Icon, IconName, Navigate, QRCode, Stat, StatusBadge, Tone, toast, useAuth } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout, {
  ConfirmDialog,
  Countdown,
  EmptyState,
  ErrorState,
  Modal,
  LoadingView,
  colomboHour,
  formatDate,
  formatDateTime,
  formatLKR,
  formatPrice,
  formatTime,
  formatToday,
  initials,
  timeAgo,
  useMockLoad,
  useNow,
} from "./DashboardLayout"
import {
  BANK_DETAILS,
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

// ---------- My bookings ----------

type BookingTab = "all" | "confirmed" | "pending" | "closed"
const TABS: { id: BookingTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "pending", label: "Pending" },
  { id: "closed", label: "Cancelled or Expired" },
]

// Cancel rules: before the event, a Pending booking or a free Confirmed booking can be cancelled.
// A paid Confirmed booking cannot (no-refund policy).
function canCancel(b: Booking, now: number) {
  const status = effectiveStatus(b, now)
  if (eventStart(b) <= now) return false
  return status === "pending" || (status === "confirmed" && b.totalAmount === 0)
}

function Bookings({
  bookings,
  setBookings,
  navigate,
}: {
  bookings: Booking[]
  setBookings: (update: (list: Booking[]) => Booking[]) => void
  navigate: Navigate
}) {
  const now = useNow()
  const { state, retry } = useMockLoad("student-bookings")
  const [tab, setTab] = useState<BookingTab>("all")
  const [query, setQuery] = useState("")
  const [uploadFor, setUploadFor] = useState<Booking | null>(null)
  const [cancelFor, setCancelFor] = useState<Booking | null>(null)
  if (state === "loading") return <LoadingView label="Loading your bookings" />
  if (state === "error") return <ErrorState onRetry={retry} />

  const q = query.trim().toLowerCase()
  // Upcoming events first (soonest first), then past events (most recent first).
  const sorted = [...bookings].sort((a, b) => {
    const pa = eventStart(a) <= now
    const pb = eventStart(b) <= now
    if (pa !== pb) return pa ? 1 : -1
    return pa ? eventStart(b) - eventStart(a) : eventStart(a) - eventStart(b)
  })
  const inTab = (b: Booking) => tab === "all" || statusView(b, now).group === tab
  const matches = (b: Booking) => {
    const e = eventById(b.eventId)
    return !q || [e.title, e.universityName, e.clubName, b.bookingRef].some((v) => v.toLowerCase().includes(q))
  }
  const visible = sorted.filter((b) => inTab(b) && matches(b))
  const count = (t: BookingTab) => sorted.filter((b) => (t === "all" || statusView(b, now).group === t) && matches(b)).length

  const submitProof = (b: Booking, fileName: string) => {
    setBookings((list) =>
      list.map((x) =>
        x._id === b._id ? { ...x, paymentStatus: "awaiting_verification", receiptFileName: fileName, receiptSubmittedAt: new Date().toISOString() } : x,
      ),
    )
    setUploadFor(null)
    toast("Payment proof submitted. The organizer will verify it, and your booking won't expire while they check.")
  }
  const cancel = (b: Booking) => {
    setBookings((list) =>
      list.map((x) =>
        x._id === b._id ? { ...x, status: "cancelled", cancelReason: "cancelled_by_student", cancelledAt: new Date().toISOString() } : x,
      ),
    )
    setCancelFor(null)
    toast(`Booking for ${eventById(b.eventId).title} cancelled.`)
  }

  return (
    <div className="view">
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filter bookings by status">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "active" : ""} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label} <span className="tab-count">{count(t.id)}</span>
            </button>
          ))}
        </div>
        <label className="search-field">
          <Icon name="search" size={17} />
          <span className="sr-only">Search bookings</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search event, university or booking ID" />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} booking{visible.length === 1 ? "" : "s"} shown
      </p>

      {visible.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon="ticket"
            title={q ? "No bookings match your search" : "No bookings here yet"}
            text={q ? "Try another event name or booking ID, or clear the search." : "When you book an event it will show up here."}
            action={
              q || tab !== "all"
                ? {
                    label: "Clear search and filters",
                    onClick: () => {
                      setQuery("")
                      setTab("all")
                    },
                  }
                : { label: "Explore events", onClick: () => navigate("explore") }
            }
          />
        </section>
      ) : (
        <ul className="booking-list">
          {visible.map((b) => (
            <BookingCard
              key={b._id}
              booking={b}
              now={now}
              onViewTicket={() => navigate("student/tickets")}
              onUpload={() => setUploadFor(b)}
              onCancel={() => setCancelFor(b)}
            />
          ))}
        </ul>
      )}

      {uploadFor && <UploadProofModal booking={uploadFor} onClose={() => setUploadFor(null)} onSubmit={(name) => submitProof(uploadFor, name)} />}
      {cancelFor && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={
            <>
              <p>
                <strong>{eventById(cancelFor.eventId).title}</strong> on {formatDate(eventById(cancelFor.eventId).startDate)}
              </p>
              <p>Your place will be released to other students. This can't be undone.</p>
            </>
          }
          confirmLabel="Cancel booking"
          onConfirm={() => cancel(cancelFor)}
          onCancel={() => setCancelFor(null)}
        />
      )}
    </div>
  )
}

function BookingCard({
  booking: b,
  now,
  onViewTicket,
  onUpload,
  onCancel,
}: {
  booking: Booking
  now: number
  onViewTicket: () => void
  onUpload: () => void
  onCancel: () => void
}) {
  const e = eventById(b.eventId)
  const view = statusView(b, now)
  const status = effectiveStatus(b, now)
  const paidConfirmed = status === "confirmed" && b.totalAmount > 0
  const upcoming = eventStart(b) > now
  const method = b.paymentMethod === "pay_later" ? " · Pay Later (bank transfer)" : b.paymentMethod === "pay_now" ? " · Paid online" : ""
  return (
    <li className={`booking-card booking-${view.tone}`}>
      <div className="booking-card-head">
        <DateTile iso={e.startDate} />
        <div className="row-main">
          <h3>{e.title}</h3>
          <span>
            {formatDate(e.startDate)} · {formatTime(e.startDate)} · {e.venue}
          </span>
          <small>
            Booking {b.bookingRef} · {formatPrice(b.totalAmount)}
            {method}
          </small>
        </div>
        <StatusBadge tone={view.tone}>{view.label}</StatusBadge>
      </div>

      {status === "pending" && b.paymentStatus === "unpaid" && b.paymentDeadline && (
        <div className="pay-box">
          <Countdown to={b.paymentDeadline} now={now} prefix="Time left to pay:" endedText="Payment window ended" />
          <p className="pay-note">
            Transfer {formatLKR(b.totalAmount)} and upload the slip before {formatDateTime(b.paymentDeadline)}. Use <strong>{b.bookingRef}</strong> as the
            reference.
          </p>
          <BankDetails />
        </div>
      )}
      {status === "pending" && b.paymentStatus === "awaiting_verification" && (
        <p className="info-line">
          <Icon name="receipt" size={16} />
          <span>
            Receipt <strong>{b.receiptFileName}</strong> sent {b.receiptSubmittedAt ? formatDateTime(b.receiptSubmittedAt) : ""}. The organizer will verify it.
            Your booking won't expire while it's being checked.
          </span>
        </p>
      )}
      {view.group === "closed" && (
        <p className="info-line reason">
          <Icon name="info" size={16} />
          {status === "expired" ? "Payment window ended" : "Cancelled by you"}
          {b.cancelledAt && status === "cancelled" ? ` on ${formatDate(b.cancelledAt)}` : ""}
        </p>
      )}
      {paidConfirmed && upcoming && (
        <p className="info-line">
          <Icon name="info" size={16} />
          Paid bookings can't be cancelled online. Contact the organizer.
        </p>
      )}

      {view.group !== "closed" && (
        <div className="booking-actions">
          {status === "confirmed" && (
            <Button icon="qr" onClick={onViewTicket}>
              View ticket
            </Button>
          )}
          {status === "pending" && b.paymentStatus === "unpaid" && (
            <Button icon="upload" onClick={onUpload}>
              Upload payment proof
            </Button>
          )}
          {canCancel(b, now) && (
            <Button variant="danger" icon="x" onClick={onCancel}>
              Cancel booking
            </Button>
          )}
        </div>
      )}
    </li>
  )
}

function BankDetails() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BANK_DETAILS.accountNumber.replace(/\s/g, ""))
      toast("Account number copied.")
    } catch {
      toast("Couldn't copy. Please select the number and copy it manually.", "error")
    }
  }
  return (
    <dl className="bank-details">
      <div>
        <dt>Bank</dt>
        <dd>
          {BANK_DETAILS.bankName}, {BANK_DETAILS.branch}
        </dd>
      </div>
      <div>
        <dt>Account name</dt>
        <dd>{BANK_DETAILS.accountName}</dd>
      </div>
      <div>
        <dt>Account number</dt>
        <dd className="copy-row">
          <span>{BANK_DETAILS.accountNumber}</span>
          <button className="copy-btn" onClick={copy}>
            <Icon name="copy" size={15} /> Copy <span className="sr-only">account number</span>
          </button>
        </dd>
      </div>
    </dl>
  )
}

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

function UploadProofModal({ booking, onClose, onSubmit }: { booking: Booking; onClose: () => void; onSubmit: (fileName: string) => void }) {
  const inputId = useId()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState("")
  const e = eventById(booking.eventId)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const pick = (f: File | undefined) => {
    setFile(null)
    setPreview(null)
    setError("")
    if (!f) return
    if (!ACCEPTED.includes(f.type)) return setError("Please choose a JPG, PNG or WebP image, or a PDF.")
    if (f.size > MAX_BYTES) return setError(`That file is ${(f.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB.`)
    setFile(f)
    if (f.type.startsWith("image/")) setPreview(URL.createObjectURL(f))
  }

  const submit = () => {
    if (!file) return setError("Choose your payment slip or receipt first.")
    onSubmit(file.name)
  }

  return (
    <Modal
      title="Upload payment proof"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon="upload" onClick={submit}>
            Submit proof
          </Button>
        </>
      }
    >
      <p className="modal-lead">
        {e.title} · {formatLKR(booking.totalAmount)} · Reference <strong>{booking.bookingRef}</strong>
      </p>
      <label className="file-drop" htmlFor={inputId}>
        <Icon name="upload" size={24} />
        <strong>Choose a file</strong>
        <small>JPG, PNG, WebP or PDF, up to 5 MB</small>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          data-autofocus
          aria-describedby={error ? `${inputId}-err` : undefined}
          aria-invalid={!!error}
          onChange={(ev) => pick(ev.target.files?.[0])}
        />
      </label>
      {error && (
        <p className="field-error" id={`${inputId}-err`} role="alert">
          <Icon name="alert" size={14} /> {error}
        </p>
      )}
      {file && (
        <div className="file-preview">
          {preview ? <img src={preview} alt={`Preview of ${file.name}`} /> : <Icon name="file" size={36} />}
          <div>
            <strong>{file.name}</strong>
            <small>
              {file.type === "application/pdf" ? "PDF" : "Image"} · {(file.size / 1024).toFixed(0)} KB
            </small>
          </div>
        </div>
      )}
      <p className="muted-note">
        <Icon name="info" size={14} /> Demo only: the file stays in your browser and is not uploaded.
      </p>
    </Modal>
  )
}

// ---------- My tickets ----------

function Tickets({ bookings, tickets, navigate }: { bookings: Booking[]; tickets: Ticket[]; navigate: Navigate }) {
  const { session } = useAuth()
  const now = useNow(60_000)
  const { state, retry } = useMockLoad("student-tickets")
  if (state === "loading") return <LoadingView label="Loading your tickets" />
  if (state === "error") return <ErrorState onRetry={retry} />

  // One ticket per booking that is currently Confirmed. Upcoming first.
  const confirmed = new Map(bookings.filter((b) => effectiveStatus(b, now) === "confirmed").map((b) => [b._id, b]))
  const list = tickets
    .filter((t) => confirmed.has(t.bookingId))
    .sort((a, b) => {
      const sa = new Date(eventById(a.eventId).startDate).getTime()
      const sb = new Date(eventById(b.eventId).startDate).getTime()
      const pa = sa <= now
      const pb = sb <= now
      if (pa !== pb) return pa ? 1 : -1
      return pa ? sb - sa : sa - sb
    })

  if (list.length === 0)
    return (
      <section className="panel">
        <EmptyState
          icon="qr"
          title="No tickets yet"
          text="Tickets appear here once a booking is confirmed. Pay Later bookings get a ticket after the organizer verifies your payment."
          action={{ label: "Go to My bookings", onClick: () => navigate("student/bookings") }}
        />
      </section>
    )

  return (
    <div className="view">
      <p className="view-intro">Show the QR code at the entrance. One ticket per booking.</p>
      <ul className="ticket-list">
        {list.map((t) => {
          const e = eventById(t.eventId)
          const b = confirmed.get(t.bookingId)!
          const past = new Date(e.startDate).getTime() <= now
          return (
            <li key={t._id} className={`ticket-card${t.checkedInAt ? " used" : ""}`}>
              <div className="ticket-body">
                <div className="ticket-top">
                  <span className="badge badge-blue">{e.category}</span>
                  {t.checkedInAt ? (
                    <StatusBadge tone="green">Checked in on {formatDate(t.checkedInAt)}</StatusBadge>
                  ) : (
                    <StatusBadge tone="green">{past ? "Confirmed" : "Valid for entry"}</StatusBadge>
                  )}
                </div>
                <h3>{e.title}</h3>
                <p>
                  <Icon name="calendar" size={16} /> {formatDate(e.startDate)} · {formatTime(e.startDate)}
                </p>
                <p>
                  <Icon name="pin" size={16} /> {e.venue}
                </p>
                <dl className="ticket-meta">
                  <div>
                    <dt>Ticket ID</dt>
                    <dd>{t.ticketCode}</dd>
                  </div>
                  <div>
                    <dt>Attendee</dt>
                    <dd>{session?.user.name}</dd>
                  </div>
                  <div>
                    <dt>Booking</dt>
                    <dd>{b.bookingRef}</dd>
                  </div>
                  <div>
                    <dt>Price</dt>
                    <dd>{formatPrice(b.totalAmount)}</dd>
                  </div>
                </dl>
                <Button
                  variant="secondary"
                  icon="download"
                  onClick={() => toast("Ticket downloads arrive in a later phase. For now, show this screen at the entrance.", "info")}
                >
                  Download
                </Button>
              </div>
              <div className="ticket-stub">
                <QRCode label={`Demo QR code for ticket ${t.ticketCode}`} />
                <strong>{t.ticketCode}</strong>
                <small>Demo QR. Real QR is generated by the server in a later phase.</small>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- Notifications (simple list) ----------

function Notifications({ notifications, onMarkAllRead }: { notifications: Notification[]; onMarkAllRead: () => void }) {
  const now = useNow(60_000)
  const unread = notifications.filter((n) => !n.read).length
  return (
    <section className="panel" aria-labelledby="all-notifications">
      <div className="panel-head">
        <h2 id="all-notifications">
          All notifications {unread > 0 && <span className="tab-count">{unread} unread</span>}
        </h2>
        {unread > 0 && (
          <Button variant="secondary" icon="check" onClick={onMarkAllRead}>
            Mark all as read
          </Button>
        )}
      </div>
      <ul className="notif-list">
        {notifications.map((n) => (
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
    </section>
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
  const [bookings, setBookings] = useState<Booking[]>(STUDENT_BOOKINGS)
  const [tickets] = useState<Ticket[]>(STUDENT_TICKETS)
  const [notifications, setNotifications] = useState<Notification[]>(STUDENT_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  let view: ReactNode
  if (sub === "") view = <Overview bookings={bookings} tickets={tickets} notifications={notifications} navigate={navigate} />
  else if (sub === "bookings") view = <Bookings bookings={bookings} setBookings={setBookings} navigate={navigate} />
  else if (sub === "tickets") view = <Tickets bookings={bookings} tickets={tickets} navigate={navigate} />
  else if (sub === "notifications") view = <Notifications notifications={notifications} onMarkAllRead={markAllRead} />
  else if (sub === "profile") view = <Profile />
  else view = <ComingSoon kind="student" sub={sub} navigate={navigate} />

  return (
    <DashboardLayout kind="student" sub={sub} navigate={navigate} notifications={notifications} onMarkAllRead={markAllRead}>
      {view}
    </DashboardLayout>
  )
}
