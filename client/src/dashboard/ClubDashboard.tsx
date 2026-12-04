// Club Admin dashboard: Overview, Payment verification and the Create event page.
import { ReactNode, useState } from "react"
import { Button, Field, Icon, Navigate } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout from "./DashboardLayout"
import { CLUB_NOTIFICATIONS, Notification } from "./mockData"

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
  const [notifications, setNotifications] = useState<Notification[]>(CLUB_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  let view: ReactNode
  if (sub === "create") view = <EventEditor navigate={navigate} />
  else view = <ComingSoon kind="club" sub={sub} navigate={navigate} />

  return (
    <DashboardLayout kind="club" sub={sub} navigate={navigate} notifications={notifications} onMarkAllRead={markAllRead}>
      {view}
    </DashboardLayout>
  )
}
