// Super Admin dashboard: Overview (with Chart.js charts) and Organizer approvals.
import { ReactNode, useState } from "react"
import { Bar, Line } from "react-chartjs-2"
import { Button, Icon, Navigate, Stat, StatusBadge, Tone, toast, useAuth } from "../ui"
import { CHART_COLORS, chartOptions } from "./ClubDashboard"
import ComingSoon from "./ComingSoon"
import DashboardLayout, { ConfirmDialog, ErrorState, LoadingView, formatDate, formatDateTime, formatLKR, useMockLoad } from "./DashboardLayout"
import {
  ADMIN_NOTIFICATIONS,
  Notification,
  ORGANIZER_REQUESTS,
  OrganizerRequest,
  PAYOUTS,
  PLATFORM_ACTIVITY,
  PLATFORM_REVENUE_MONTHLY,
  PLATFORM_STATS,
  Payout,
  TOP_UNIVERSITIES,
  TRANSACTIONS,
  Transaction,
} from "./mockData"

const compactLKR = (n: number) => (n >= 1_000_000 ? `LKR ${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `LKR ${Math.round(n / 1000)}K` : formatLKR(n))

const TX_TONE: Record<Transaction["status"], { tone: Tone; label: string }> = {
  completed: { tone: "green", label: "Completed" },
  pending: { tone: "yellow", label: "Pending" },
  failed: { tone: "red", label: "Failed" },
}

export const REQUEST_TONE: Record<OrganizerRequest["approvalStatus"], { tone: Tone; label: string }> = {
  pending: { tone: "yellow", label: "Pending" },
  approved: { tone: "green", label: "Approved" },
  rejected: { tone: "red", label: "Rejected" },
}

type RequestActions = { approve: (r: OrganizerRequest) => void; reject: (r: OrganizerRequest) => void }

// ---------- Overview ----------

function Overview({
  requests,
  actions,
  payouts,
  onMarkPaid,
  navigate,
}: {
  requests: OrganizerRequest[]
  actions: RequestActions
  payouts: Payout[]
  onMarkPaid: (p: Payout) => void
  navigate: Navigate
}) {
  const { session } = useAuth()
  const { state, retry } = useMockLoad("admin-overview")
  if (state === "loading") return <LoadingView />
  if (state === "error") return <ErrorState onRetry={retry} />

  const pending = requests.filter((r) => r.approvalStatus === "pending")
  const newlyApproved = requests.filter((r) => r.approvalStatus === "approved").length - ORGANIZER_REQUESTS.filter((r) => r.approvalStatus === "approved").length
  const months = PLATFORM_REVENUE_MONTHLY
  const total = months.reduce((s, m) => s + m.revenue, 0)
  const totalCommission = months.reduce((s, m) => s + m.commission, 0)
  const peak = months.reduce((a, b) => (b.revenue > a.revenue ? b : a))
  const firstName = session?.user.name.split(" ")[0] ?? "there"

  return (
    <div className="view">
      <div className="dash-title">
        <div>
          <span className="eyebrow">Platform administration</span>
          <h2>Hello, {firstName}.</h2>
          <p>Platform health, money flow and organizers waiting for you.</p>
        </div>
        <Button icon="shield" onClick={() => navigate("super/approvals")}>
          Review organizers ({pending.length})
        </Button>
      </div>

      <div className="stats stats-5">
        <Stat icon="users" label="Total users" value={PLATFORM_STATS.totalUsers.toLocaleString("en-US")} note="+12.4% this month" />
        <Stat icon="shield" label="Active organizers" value={String(PLATFORM_STATS.activeOrganizers + newlyApproved)} note={`${pending.length} waiting for approval`} />
        <Stat icon="calendar" label="Events" value={String(PLATFORM_STATS.events)} note="Across 14 universities" />
        <Stat icon="receipt" label="Transactions" value={compactLKR(PLATFORM_STATS.transactions)} note="This academic year" />
        <Stat icon="wallet" label="Commission earned" value={compactLKR(PLATFORM_STATS.commission)} note="5% of ticket sales" />
      </div>

      <div className="chart-grid">
        <section className="panel" aria-labelledby="chart-revenue">
          <div className="panel-head">
            <h2 id="chart-revenue">Revenue and commission</h2>
            <span className="panel-note">Jul to Dec 2026</span>
          </div>
          <div className="chart-box">
            <Line
              role="img"
              aria-label={`Line chart of monthly ticket revenue and platform commission, peaking at ${formatLKR(peak.revenue)} in ${peak.month}`}
              options={{
                ...chartOptions({ legend: true, money: true }),
                scales: {
                  x: { grid: { display: false } },
                  y: { beginAtZero: true, grid: { color: CHART_COLORS.grid }, ticks: { callback: (v: string | number) => compactLKR(Number(v)) } },
                },
              }}
              data={{
                labels: months.map((m) => m.month),
                datasets: [
                  { label: "Ticket revenue", data: months.map((m) => m.revenue), borderColor: CHART_COLORS.blue, backgroundColor: "rgba(47,97,214,.1)", fill: true, tension: 0.35, pointRadius: 4 },
                  { label: "Commission", data: months.map((m) => m.commission), borderColor: CHART_COLORS.pink, backgroundColor: "rgba(212,91,195,.18)", borderDash: [6, 4], tension: 0.35, pointRadius: 4, pointStyle: "rectRot", fill: true },
                ],
              }}
            />
          </div>
          <p className="chart-summary">
            {formatLKR(total)} in ticket sales since July, earning {formatLKR(totalCommission)} in commission. November was the peak month; December is month to date.
          </p>
        </section>
        <section className="panel" aria-labelledby="chart-universities">
          <div className="panel-head">
            <h2 id="chart-universities">Top universities by events</h2>
          </div>
          <div className="chart-box">
            <Bar
              role="img"
              aria-label={`Bar chart of events per university, led by ${TOP_UNIVERSITIES[0].name} with ${TOP_UNIVERSITIES[0].events}`}
              options={chartOptions()}
              data={{
                labels: TOP_UNIVERSITIES.map((u) => u.short),
                datasets: [
                  {
                    label: "Events",
                    data: TOP_UNIVERSITIES.map((u) => u.events),
                    backgroundColor: TOP_UNIVERSITIES.map((_, i) => (i === 0 ? CHART_COLORS.violet : CHART_COLORS.blue)),
                    borderRadius: 6,
                  },
                ],
              }}
            />
          </div>
          <p className="chart-summary">{TOP_UNIVERSITIES.map((u) => `${u.name} ${u.events}`).join(", ")} events.</p>
        </section>
      </div>

      <div className="dash-grid wide-side">
        <section className="panel" aria-labelledby="recent-tx">
          <div className="panel-head">
            <h2 id="recent-tx">Recent transactions</h2>
            <button onClick={() => navigate("super/transactions")}>View all</button>
          </div>
          <table className="dtable">
            <thead>
              <tr>
                <th scope="col">Booking</th>
                <th scope="col">Event</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {TRANSACTIONS.map((t) => (
                <tr key={t._id}>
                  <td data-label="Booking">
                    <strong>{t.studentName}</strong>
                    <small>
                      {t.bookingRef} · {formatDate(t.createdAt)}
                    </small>
                  </td>
                  <td data-label="Event">
                    {t.eventTitle}
                    <small>{t.clubName}</small>
                  </td>
                  <td data-label="Amount">
                    {formatLKR(t.totalAmount)}
                    <small>Fee {formatLKR(t.commission)}</small>
                  </td>
                  <td data-label="Status">
                    <StatusBadge tone={TX_TONE[t.status].tone}>{TX_TONE[t.status].label}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel" aria-labelledby="pending-orgs">
          <div className="panel-head">
            <h2 id="pending-orgs">Pending organizer approvals</h2>
            <button onClick={() => navigate("super/approvals")}>See all</button>
          </div>
          {pending.length === 0 ? (
            <p className="all-clear">
              <Icon name="check" size={18} /> No organizers waiting.
            </p>
          ) : (
            <ul className="approval-list">
              {pending.slice(0, 4).map((r) => (
                <li key={r._id}>
                  <div>
                    <strong>{r.name}</strong>
                    <span>
                      {r.clubName} · {r.universityName}
                    </span>
                  </div>
                  <div className="approval-actions">
                    <Button variant="secondary" icon="check" onClick={() => actions.approve(r)} ariaLabel={`Approve ${r.name}`}>
                      Approve
                    </Button>
                    <Button variant="danger" icon="x" onClick={() => actions.reject(r)} ariaLabel={`Reject ${r.name}`}>
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="dash-grid wide-side">
        <section className="panel" aria-labelledby="payouts">
          <div className="panel-head">
            <h2 id="payouts">Weekly payouts</h2>
            <span className="panel-note">Week of 23 to 29 Nov 2026</span>
          </div>
          <table className="dtable">
            <thead>
              <tr>
                <th scope="col">Organizer</th>
                <th scope="col">Gross</th>
                <th scope="col">Commission</th>
                <th scope="col">Net</th>
                <th scope="col">
                  <span className="sr-only">Status</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((p) => (
                <tr key={p._id}>
                  <td data-label="Organizer">
                    <strong>{p.clubName}</strong>
                    <small>{p.organizerName}</small>
                  </td>
                  <td data-label="Gross">{formatLKR(p.grossAmount)}</td>
                  <td data-label="Commission">{formatLKR(p.commissionAmount)}</td>
                  <td data-label="Net">
                    <strong>{formatLKR(p.netAmount)}</strong>
                  </td>
                  <td className="row-actions">
                    {p.status === "paid" ? (
                      <StatusBadge tone="green">Paid {p.paidAt ? formatDate(p.paidAt) : ""}</StatusBadge>
                    ) : (
                      <Button variant="secondary" icon="check" onClick={() => onMarkPaid(p)} ariaLabel={`Mark payout to ${p.clubName} as paid`}>
                        Mark as paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel" aria-labelledby="activity">
          <div className="panel-head">
            <h2 id="activity">Platform activity</h2>
          </div>
          <ul className="activity-list">
            {PLATFORM_ACTIVITY.map((a) => (
              <li key={a._id}>
                <strong>{a.actor}</strong> {a.action}
                <small>{formatDateTime(a.createdAt)}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

// ---------- the dashboard ----------

export default function AdminDashboard({ sub, navigate }: { sub: string; navigate: Navigate }) {
  // Mock state lives here so it survives switching between sub-views.
  const [requests, setRequests] = useState<OrganizerRequest[]>(ORGANIZER_REQUESTS)
  const [payouts, setPayouts] = useState<Payout[]>(PAYOUTS)
  const [rejecting, setRejecting] = useState<OrganizerRequest | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>(ADMIN_NOTIFICATIONS)
  const markAllRead = () => setNotifications((list) => list.map((n) => ({ ...n, read: true })))

  const decide = (r: OrganizerRequest, approvalStatus: "approved" | "rejected", rejectionReason?: string) =>
    setRequests((list) => list.map((x) => (x._id === r._id ? { ...x, approvalStatus, rejectionReason } : x)))
  const actions: RequestActions = {
    approve: (r) => {
      decide(r, "approved")
      toast(`${r.name} approved. They can now log in as a Club Admin for ${r.clubName}.`)
    },
    reject: (r) => setRejecting(r),
  }
  const markPaid = (p: Payout) => {
    setPayouts((list) => list.map((x) => (x._id === p._id ? { ...x, status: "paid", paidAt: new Date().toISOString() } : x)))
    toast(`Payout of ${formatLKR(p.netAmount)} to ${p.clubName} marked as paid.`)
  }

  let view: ReactNode
  if (sub === "") view = <Overview requests={requests} actions={actions} payouts={payouts} onMarkPaid={markPaid} navigate={navigate} />
  else view = <ComingSoon kind="super" sub={sub} navigate={navigate} />

  const pendingCount = requests.filter((r) => r.approvalStatus === "pending").length
  return (
    <DashboardLayout
      kind="super"
      sub={sub}
      navigate={navigate}
      notifications={notifications}
      onMarkAllRead={markAllRead}
      navBadges={{ approvals: pendingCount }}
    >
      {view}
      {rejecting && (
        <ConfirmDialog
          title="Reject this organizer?"
          message={
            <p>
              {rejecting.name} · {rejecting.clubName}, {rejecting.universityName}. They will see your reason and can apply again.
            </p>
          }
          confirmLabel="Reject request"
          reasonLabel="Reason for rejecting"
          onCancel={() => setRejecting(null)}
          onConfirm={(reason) => {
            decide(rejecting, "rejected", reason)
            toast(`Request from ${rejecting.name} rejected.`)
            setRejecting(null)
          }}
        />
      )}
    </DashboardLayout>
  )
}
