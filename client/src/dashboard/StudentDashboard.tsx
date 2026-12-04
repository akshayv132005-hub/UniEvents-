// Student dashboard: Overview, My bookings, My tickets, Notifications and Profile.
import { ReactNode, useState } from "react"
import { Button, Field, Icon, Navigate, useAuth } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout, { initials } from "./DashboardLayout"
import { Notification, STUDENT_NOTIFICATIONS } from "./mockData"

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
  const [notifications, setNotifications] = useState<Notification[]>(STUDENT_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  let view: ReactNode
  if (sub === "profile") view = <Profile />
  else view = <ComingSoon kind="student" sub={sub} navigate={navigate} />

  return (
    <DashboardLayout kind="student" sub={sub} navigate={navigate} notifications={notifications} onMarkAllRead={markAllRead}>
      {view}
    </DashboardLayout>
  )
}
