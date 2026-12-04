// Shared placeholder for sidebar items that are planned for a later phase.
import { Button, Icon, Navigate } from "../ui"
import { DashKind, NAV } from "./DashboardLayout"

export default function ComingSoon({ kind, sub, navigate }: { kind: DashKind; sub: string; navigate: Navigate }) {
  const item = NAV[kind].find((n) => n.sub === sub)
  return (
    <section className="panel coming-soon">
      <span className="coming-icon">
        <Icon name={item?.icon ?? "calendar"} size={30} />
      </span>
      <span className="badge badge-blue">
        <Icon name="clock" size={13} /> Coming in the next phase
      </span>
      <h2>{item?.label ?? "This page"} is on its way</h2>
      <p>This part of the dashboard is planned for the next phase of UniEvent Hub. Everything else in the menu works today.</p>
      <Button variant="secondary" icon="home" onClick={() => navigate(kind)}>
        Back to overview
      </Button>
    </section>
  )
}
