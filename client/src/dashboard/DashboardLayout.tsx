// Shared dashboard shell (sidebar, top bar, mobile drawer) plus the small building blocks every
// dashboard view uses: formatters, a live clock, modal/drawer/confirm dialogs, loading, empty
// and error states.
import { ReactNode, RefObject, useEffect, useId, useRef, useState } from "react"
import type { Role } from "../api"
import { Button, Icon, IconName, Logo, Navigate, useAuth } from "../ui"
import type { Notification } from "./mockData"

// ---------- formatting (Asia/Colombo) ----------

const TZ = "Asia/Colombo"
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ })
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ })
const weekdayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: TZ })
const hourFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: TZ })

export const formatDate = (iso: string) => dateFmt.format(new Date(iso)) // 12 Dec 2026
export const formatTime = (iso: string) => timeFmt.format(new Date(iso)) // 9:00 AM
export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${formatTime(iso)}`
export const formatToday = (now: number) => weekdayFmt.format(new Date(now))
export const colomboHour = (now: number) => Number(hourFmt.format(new Date(now)))
export const formatLKR = (amount: number) => `LKR ${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
export const formatPrice = (amount: number) => (amount === 0 ? "Free" : formatLKR(amount))

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return d > 0 ? `${d}d ${h}h ${m}m ${s}s` : `${h}h ${m}m ${s}s`
}

export function timeAgo(iso: string, now: number) {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000)
  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  return formatDate(iso)
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("")

// ---------- live clock (pauses while the tab is hidden) ----------

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let id: number | undefined
    const start = () => {
      setNow(Date.now())
      id = window.setInterval(() => setNow(Date.now()), intervalMs)
    }
    const stop = () => {
      window.clearInterval(id)
      id = undefined
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    if (!document.hidden) start()
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      stop()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [intervalMs])
  return now
}

// Visible countdown that ticks every second; screen readers only hear coarse updates
// (hourly above one hour, then each minute, then when it ends).
export function Countdown({ to, now, prefix, endedText }: { to: string; now: number; prefix: string; endedText: string }) {
  const left = new Date(to).getTime() - now
  const ended = left <= 0
  const mins = Math.ceil(left / 60000)
  const spoken = ended
    ? endedText
    : mins > 60
      ? `${prefix} about ${Math.round(mins / 60)} hours`
      : `${prefix} ${mins} minute${mins === 1 ? "" : "s"}`
  return (
    <span className={`countdown${ended ? " ended" : left < 3 * 3600_000 ? " urgent" : ""}`}>
      <Icon name="clock" size={15} />
      <span aria-hidden="true">
        {ended ? (
          endedText
        ) : (
          <>
            {prefix} <strong>{formatDuration(left)}</strong>
          </>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
    </span>
  )
}

// ---------- focus trap for modals and drawers ----------

const trapStack: symbol[] = []
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!active || !ref.current) return
    const el = ref.current
    const me = Symbol("trap")
    trapStack.push(me)
    const previous = document.activeElement as HTMLElement | null
    const items = () => Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length > 0)
    ;(el.querySelector<HTMLElement>("[data-autofocus]") ?? items()[0] ?? el).focus()
    const onKey = (e: KeyboardEvent) => {
      if (trapStack[trapStack.length - 1] !== me) return // only the top-most dialog reacts
      if (e.key === "Escape") {
        e.preventDefault()
        onCloseRef.current()
      } else if (e.key === "Tab") {
        const list = items()
        if (list.length === 0) return e.preventDefault()
        const first = list[0]
        const last = list[list.length - 1]
        if (!el.contains(document.activeElement)) {
          e.preventDefault()
          ;(e.shiftKey ? last : first).focus()
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("keydown", onKey)
    document.body.classList.add("no-scroll")
    return () => {
      document.removeEventListener("keydown", onKey)
      trapStack.splice(trapStack.indexOf(me), 1)
      if (trapStack.length === 0) document.body.classList.remove("no-scroll")
      // Return focus to the trigger; if it is gone (e.g. the booking changed), go to the main content.
      if (previous && document.contains(previous)) previous.focus()
      else {
        const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]')
        ;(dialogs[dialogs.length - 1] ?? document.getElementById("dash-main"))?.focus()
      }
    }
  }, [active, ref])
}

// Centered dialog, or a side drawer with variant="drawer".
export function Modal({
  title,
  onClose,
  children,
  footer,
  variant = "dialog",
  wide,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  variant?: "dialog" | "drawer"
  wide?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useFocusTrap(ref, true, onClose)
  return (
    <div className={`overlay overlay-${variant}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        className={`modal modal-${variant}${wide ? " modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// Confirm dialog for destructive actions. With reasonLabel set, a reason is required.
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  danger = true,
  reasonLabel,
  onConfirm,
  onCancel,
}: {
  title: string
  message: ReactNode
  confirmLabel: string
  danger?: boolean
  reasonLabel?: string
  onConfirm: (reason: string) => void
  onCancel: () => void
}) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const reasonId = useId()
  const submit = () => {
    if (reasonLabel && reason.trim().length < 5) {
      setError("Please give a short reason (at least 5 characters).")
      return
    }
    onConfirm(reason.trim())
  }
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Keep it
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={submit} className={danger ? "btn-danger-solid" : ""}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="confirm-message">{message}</div>
      {reasonLabel && (
        <label className="field" htmlFor={reasonId}>
          <span>
            {reasonLabel} <em className="req">(required)</em>
          </span>
          <textarea
            id={reasonId}
            data-autofocus
            rows={3}
            value={reason}
            aria-invalid={!!error}
            aria-describedby={error ? `${reasonId}-err` : undefined}
            onChange={(e) => {
              setReason(e.target.value)
              setError("")
            }}
          />
          {error && (
            <small className="field-error" id={`${reasonId}-err`}>
              <Icon name="alert" size={14} /> {error}
            </small>
          )}
        </label>
      )}
    </Modal>
  )
}

// ---------- loading, empty and error states ----------

const loadedViews = new Set<string>()

// Simulates the first fetch of a view. Add ?demo=error to the URL to see the error state once.
export function useMockLoad(key: string, ms = 650) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "error">(loadedViews.has(key) ? "ready" : "loading")
  useEffect(() => {
    if (loadedViews.has(key)) {
      setState("ready")
      return
    }
    setState("loading")
    const failOnce = attempt === 0 && window.location.hash.includes("demo=error")
    const t = window.setTimeout(() => {
      if (failOnce) setState("error")
      else {
        loadedViews.add(key)
        setState("ready")
      }
    }, ms)
    return () => window.clearTimeout(t)
  }, [key, attempt, ms])
  return { state, retry: () => setAttempt((a) => a + 1) }
}

export function LoadingView({ label = "Loading dashboard" }: { label?: string }) {
  return (
    <div className="skeleton-view" aria-busy="true">
      <span className="sr-only" role="status">
        {label}…
      </span>
      <div className="skeleton-stats">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
      <div className="skeleton-grid">
        <div className="skeleton skeleton-panel" />
        <div className="skeleton skeleton-panel short" />
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName
  title: string
  text: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <Button variant="secondary" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="empty-state error-state" role="alert">
      <span>
        <Icon name="alert" size={26} />
      </span>
      <h3>We couldn't load this page</h3>
      <p>The connection dropped while loading the data. Your bookings are safe. Try again.</p>
      <Button icon="refresh" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

// ---------- navigation ----------

export type DashKind = "student" | "club" | "super"
type NavItem = { sub: string; label: string; icon: IconName; built: boolean }

export const NAV: Record<DashKind, NavItem[]> = {
  student: [
    { sub: "", label: "Overview", icon: "home", built: true },
    { sub: "bookings", label: "My bookings", icon: "ticket", built: true },
    { sub: "tickets", label: "My tickets", icon: "qr", built: true },
    { sub: "notifications", label: "Notifications", icon: "bell", built: true },
    { sub: "profile", label: "Profile", icon: "user", built: true },
  ],
  club: [
    { sub: "", label: "Overview", icon: "home", built: true },
    { sub: "payments", label: "Payment verification", icon: "receipt", built: true },
    { sub: "events", label: "My events", icon: "calendar", built: false },
    { sub: "create", label: "Create event", icon: "plus", built: true },
    { sub: "registrations", label: "Registrations", icon: "users", built: false },
    { sub: "attendance", label: "Attendance", icon: "check", built: false },
    { sub: "analytics", label: "Analytics", icon: "chart", built: false },
    { sub: "messages", label: "Messages", icon: "message", built: false },
    { sub: "payouts", label: "Payouts", icon: "wallet", built: false },
  ],
  super: [
    { sub: "", label: "Overview", icon: "home", built: true },
    { sub: "approvals", label: "Organizer approvals", icon: "shield", built: true },
    { sub: "users", label: "Users", icon: "users", built: false },
    { sub: "events", label: "Events", icon: "calendar", built: false },
    { sub: "transactions", label: "Transactions", icon: "receipt", built: false },
    { sub: "payouts", label: "Payouts", icon: "wallet", built: false },
    { sub: "reports", label: "Reports", icon: "chart", built: false },
    { sub: "settings", label: "Settings", icon: "settings", built: false },
  ],
}

const PORTAL_NAME: Record<DashKind, string> = { student: "Student portal", club: "Club workspace", super: "Platform admin" }
export const ROLE_LABEL: Record<Role, string> = { student: "Student", club_admin: "Club Admin", super_admin: "Super Admin" }

export const navLabel = (kind: DashKind, sub: string) => NAV[kind].find((n) => n.sub === sub)?.label ?? "Overview"

// ---------- small popover menu (bell and avatar) ----------

function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement | null>, trigger: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close()
        trigger.current?.focus()
      }
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, close, ref, trigger])
}

function BellMenu({
  kind,
  notifications,
  onMarkAllRead,
  navigate,
}: {
  kind: DashKind
  notifications: Notification[]
  onMarkAllRead: () => void
  navigate: Navigate
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const now = useNow(60_000)
  const close = () => setOpen(false)
  useDismiss(open, close, ref, trigger)
  const unread = notifications.filter((n) => !n.read).length
  return (
    <div className="menu-wrap">
      <button
        ref={trigger}
        className="icon-btn bell"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" />
        {unread > 0 && (
          <span className="bell-count" aria-hidden="true">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="popover notif-popover" ref={ref}>
          <div className="popover-head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button className="text-link" onClick={onMarkAllRead}>
                Mark all as read
              </button>
            )}
          </div>
          <ul>
            {notifications.slice(0, 4).map((n) => (
              <li key={n._id} className={n.read ? "" : "unread"}>
                <strong>{n.title}</strong>
                <span>{n.message}</span>
                <small>{timeAgo(n.createdAt, now)}</small>
              </li>
            ))}
          </ul>
          {kind === "student" && (
            <button
              className="popover-foot"
              onClick={() => {
                close()
                navigate("student/notifications")
              }}
            >
              View all notifications
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function AvatarMenu({ navigate }: { navigate: Navigate }) {
  const { session, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)
  useDismiss(open, close, ref, trigger)
  if (!session) return null
  const { user } = session
  return (
    <div className="menu-wrap">
      <button
        ref={trigger}
        className="avatar-btn"
        aria-label={`Account menu for ${user.name}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
      >
        <span className="avatar">{initials(user.name)}</span>
        <span className="avatar-name">{user.name}</span>
        <Icon name="chevron" size={14} />
      </button>
      {open && (
        <div className="popover account-popover" ref={ref}>
          <div className="account-head">
            <span className="avatar">{initials(user.name)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
              <span className="role-pill">{ROLE_LABEL[user.role]}</span>
            </div>
          </div>
          <button
            onClick={() => {
              close()
              navigate("home")
            }}
          >
            <Icon name="home" size={16} /> Return to website
          </button>
          <button onClick={logout}>
            <Icon name="logout" size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  )
}

// ---------- the shell ----------

export default function DashboardLayout({
  kind,
  sub,
  navigate,
  notifications,
  onMarkAllRead,
  navBadges = {},
  title,
  children,
}: {
  kind: DashKind
  sub: string
  navigate: Navigate
  notifications: Notification[]
  onMarkAllRead: () => void
  navBadges?: Record<string, number>
  title?: string
  children: ReactNode
}) {
  const { session, logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const sidebarRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const lastTitle = useRef(title ?? navLabel(kind, sub))
  const pageTitle = title ?? navLabel(kind, sub)

  useFocusTrap(sidebarRef, drawerOpen, () => setDrawerOpen(false))

  // Close the drawer if the window grows to desktop width.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1001px)")
    const onChange = () => mq.matches && setDrawerOpen(false)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    const original = document.title
    return () => {
      document.title = original
    }
  }, [])

  // On a sub-view change, move focus to the new page title (announces the page to screen readers).
  useEffect(() => {
    document.title = `${pageTitle} · UniEvent Hub`
    if (lastTitle.current === pageTitle) return // first render (and StrictMode re-run)
    lastTitle.current = pageTitle
    window.scrollTo(0, 0)
    headingRef.current?.focus()
  }, [pageTitle])

  const roleLabel = session ? ROLE_LABEL[session.user.role] : ""

  return (
    <div className="dashboard">
      <a
        className="skip-link"
        href="#dash-main"
        onClick={(e) => {
          e.preventDefault() // keep the hash route intact
          mainRef.current?.focus()
        }}
      >
        Skip to content
      </a>
      {drawerOpen && <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}
      <aside
        ref={sidebarRef}
        className={`dash-sidebar${drawerOpen ? " open" : ""}`}
        aria-label="Dashboard"
        {...(drawerOpen ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className="sidebar-top">
          <Logo navigate={navigate} />
          <button className="icon-btn drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>
        <p className="sidebar-role">
          {PORTAL_NAME[kind]}
          {roleLabel && <span>{roleLabel}</span>}
        </p>
        <nav aria-label={`${PORTAL_NAME[kind]} navigation`}>
          {NAV[kind].map((item) => {
            const active = item.sub === sub
            const href = `#/${kind}${item.sub ? `/${item.sub}` : ""}`
            return (
              <a
                key={item.sub}
                href={href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {!!navBadges[item.sub] && (
                  <b className="nav-count" aria-label={`${navBadges[item.sub]} pending`}>
                    {navBadges[item.sub]}
                  </b>
                )}
                {!item.built && <small className="nav-soon">Soon</small>}
              </a>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <a href="#/home" className="sidebar-link">
            <Icon name="external" />
            Return to website
          </a>
          <button className="sidebar-link" onClick={logout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </aside>
      <div className="dash-main">
        <header className="dash-topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
          >
            <Icon name="menu" />
          </button>
          <div className="topbar-title">
            <nav aria-label="Breadcrumb">
              <ol className="breadcrumb">
                <li>
                  <a href={`#/${kind}`}>{PORTAL_NAME[kind]}</a>
                </li>
                <li aria-current="page">{pageTitle}</li>
              </ol>
            </nav>
            <h1 ref={headingRef} tabIndex={-1}>
              {pageTitle}
            </h1>
          </div>
          <div className="topbar-actions">
            <a href="#/home" className="topbar-return">
              <Icon name="arrow" size={16} />
              Return to website
            </a>
            <span className="sample-chip" title="Numbers and lists on this page are sample data. Your name comes from your account.">
              <Icon name="info" size={14} />
              Sample data
            </span>
            <BellMenu kind={kind} notifications={notifications} onMarkAllRead={onMarkAllRead} navigate={navigate} />
            <AvatarMenu navigate={navigate} />
          </div>
        </header>
        <main id="dash-main" ref={mainRef} tabIndex={-1} className="dash-content">
          {children}
        </main>
      </div>
    </div>
  )
}
