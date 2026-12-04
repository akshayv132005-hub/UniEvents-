// Super Admin dashboard: Overview and Organizer approvals.
import { ReactNode, useState } from "react"
import { Navigate } from "../ui"
import ComingSoon from "./ComingSoon"
import DashboardLayout from "./DashboardLayout"
import { ADMIN_NOTIFICATIONS, Notification } from "./mockData"

export default function AdminDashboard({ sub, navigate }: { sub: string; navigate: Navigate }) {
  const [notifications, setNotifications] = useState<Notification[]>(ADMIN_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  let view: ReactNode
  view = <ComingSoon kind="super" sub={sub} navigate={navigate} />

  return (
    <DashboardLayout kind="super" sub={sub} navigate={navigate} notifications={notifications} onMarkAllRead={markAllRead}>
      {view}
    </DashboardLayout>
  )
}
