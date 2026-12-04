// Shared UI helpers used by App.tsx and the dashboards (kept here to avoid circular imports).
import { ReactNode, createContext, useContext, useEffect, useState } from "react"
import type { Session } from "./api"

export type Navigate = (route: string) => void

// ---------- logged-in state ----------

export const AuthContext = createContext<{ session: Session | null; logout: () => void }>({
  session: null,
  logout: () => {},
})

export const useAuth = () => useContext(AuthContext)

// ---------- icons ----------

export type IconName =
  | "calendar" | "pin" | "clock" | "search" | "bell" | "user" | "ticket" | "chart" | "plus" | "users"
  | "check" | "arrow" | "eye" | "menu" | "home" | "edit" | "logout" | "x" | "upload" | "copy" | "alert"
  | "info" | "download" | "receipt" | "wallet" | "message" | "settings" | "shield" | "file" | "qr"
  | "refresh" | "building" | "chevron" | "external"

const ICON_PATHS: Record<IconName, ReactNode> = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4Z" />
      <path d="M12 7v2M12 11v2M12 15v2" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  plus: <path d="M12 5v14M5 12h14" />,
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  arrow: <path d="m15 18-6-6 6-6" />,
  eye: (
    <>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v11h14V10M9 21v-7h6v7" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>
  ),
  logout: <path d="M10 17l5-5-5-5M15 12H3M21 3v18" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  download: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="M3 10h18M16 15h2M6 6l9-3 1 3" />
    </>
  ),
  message: <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
      <path d="M14 3v6h6" />
    </>
  ),
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3M21 14v.01M14 21h3M21 18v3h-1" />
    </>
  ),
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />,
  building: (
    <>
      <path d="M4 21V5l8-3 8 3v16" />
      <path d="M9 21v-4h6v4M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
}

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  )
}

// ---------- buttons, logo, fields ----------

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  icon,
  full,
  disabled,
  className,
  ariaLabel,
}: {
  children?: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost" | "danger"
  type?: "button" | "submit"
  icon?: IconName
  full?: boolean
  disabled?: boolean
  className?: string
  ariaLabel?: string
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`btn btn-${variant}${full ? " btn-full" : ""}${className ? ` ${className}` : ""}`}
    >
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  )
}

export function Logo({ navigate }: { navigate: Navigate }) {
  return (
    <button className="logo" onClick={() => navigate("home")} aria-label="UniEvent Hub home">
      <span>
        <Icon name="calendar" size={17} />
      </span>{" "}
      UniEvent Hub
    </button>
  )
}

export function Field({
  label,
  placeholder,
  type = "text",
  hint,
  required,
}: {
  label: string
  placeholder?: string
  type?: string
  hint?: string
  required?: boolean
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} placeholder={placeholder} required={required} />
      {hint && <small>{hint}</small>}
    </label>
  )
}

// ---------- status badges and stat cards ----------

// Green = confirmed/approved, Yellow = pending, Red = cancelled/expired/rejected. Always icon + text.
export type Tone = "green" | "yellow" | "red" | "blue" | "grey"

const TONE_ICON: Record<Tone, IconName> = {
  green: "check",
  yellow: "clock",
  red: "x",
  blue: "info",
  grey: "info",
}

export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`badge badge-${tone}`}>
      <Icon name={TONE_ICON[tone]} size={13} />
      {children}
    </span>
  )
}

export function Stat({ icon, label, value, note }: { icon: IconName; label: string; value: string; note?: string }) {
  return (
    <article className="stat">
      <span>
        <Icon name={icon} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        {note && <p>{note}</p>}
      </div>
    </article>
  )
}

// Placeholder QR pattern. Real QR codes are generated by the server in a later phase.
export function QRCode({ label = "Demo QR ticket code" }: { label?: string }) {
  const cells =
    "111111101010111111110100001011100100000110111010111010111011101101110101010111011011101011101011101110110000101010101000011111111010101111111000000001110000000001101010110110101101011101101011001010011100110111100101001101100110001010111010101110101111001101010001010011111111101010111010110100001011110101110110111010110010101011101101110101101001011101011011101111101110111011000010001000101000111111111010101010101".split(
      "",
    )
  return (
    <div className="qr" role="img" aria-label={label}>
      {cells.map((c, i) => (
        <i key={i} className={c === "1" ? "on" : ""} />
      ))}
    </div>
  )
}

// ---------- toasts ----------
// A tiny module-level store so App (the route guard) and dashboards can both call toast().

export type ToastKind = "success" | "error" | "info"
type ToastItem = { id: number; message: string; kind: ToastKind }

let toastItems: ToastItem[] = []
let toastId = 0
const listeners = new Set<(items: ToastItem[]) => void>()
const emit = () => listeners.forEach((l) => l(toastItems))

export function toast(message: string, kind: ToastKind = "success") {
  // Ignore an identical toast fired twice in quick succession (e.g. React StrictMode effects).
  if (toastItems.some((t) => t.message === message)) return
  const id = ++toastId
  toastItems = [...toastItems, { id, message, kind }]
  emit()
  window.setTimeout(() => dismissToast(id), kind === "error" ? 7000 : 4500)
}

export function dismissToast(id: number) {
  toastItems = toastItems.filter((t) => t.id !== id)
  emit()
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>(toastItems)
  useEffect(() => {
    listeners.add(setItems)
    return () => {
      listeners.delete(setItems)
    }
  }, [])
  const icon: Record<ToastKind, IconName> = { success: "check", error: "alert", info: "info" }
  return (
    <div className="toasts">
      {/* Polite region for success/info, assertive for errors. Always mounted so screen readers pick up changes. */}
      <div className="toaster" role="status" aria-live="polite">
        {items
          .filter((t) => t.kind !== "error")
          .map((t) => (
            <div key={t.id} className={`toast toast-${t.kind}`}>
              <Icon name={icon[t.kind]} size={17} />
              <span>{t.message}</span>
              <button onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">
                <Icon name="x" size={15} />
              </button>
            </div>
          ))}
      </div>
      <div className="toaster toaster-errors" role="alert" aria-live="assertive">
        {items
          .filter((t) => t.kind === "error")
          .map((t) => (
            <div key={t.id} className="toast toast-error">
              <Icon name="alert" size={17} />
              <span>{t.message}</span>
              <button onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">
                <Icon name="x" size={15} />
              </button>
            </div>
          ))}
      </div>
    </div>
  )
}
