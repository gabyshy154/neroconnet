import { useState } from "react"
import { Badge, Card } from "../components/ui"
import { customerFor, money, orderTotal } from "../components/billingView"
import { BILLING_CONFIG, getToday } from "../config"
import { getPaymentStatus } from "../lib/billing"
import { useBillingStore } from "../store/billingStore"

/**
 * Each staff member sees only their own commission (same rule as the Admin Portal, where
 * employees see only theirs and the Admin sees everyone's).
 */
export function Commission() {
  const data = useBillingStore((state) => state)
  const signedIn = data.staff.find((person) => person.id === data.signedInStaffId)
  const [period, setPeriod] = useState<"today" | "week">("today")
  const today = getToday()
  const todayDate = new Date(`${today}T00:00:00.000Z`)
  const weekStart = new Date(todayDate)
  weekStart.setUTCDate(todayDate.getUTCDate() - ((todayDate.getUTCDay() + 6) % 7))
  const start = weekStart.toISOString().slice(0, 10)

  const entries = data.commissions
    .filter((entry) => entry.salesPersonId === signedIn?.id)
    .filter((entry) => {
      const order = data.orders.find((item) => item.id === entry.orderId)
      if (
        !order ||
        order.status !== "Claimed" ||
        getPaymentStatus(order, orderTotal(order)) !== "Paid in Full"
      ) {
        return false
      }
      const date = entry.postedAt.slice(0, 10)
      return period === "today" ? date === today : date >= start && date <= today
    })
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  const pieces = entries.reduce((sum, entry) => sum + entry.pieces, 0)
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">My commission</span>
          <h2 className="text-lg font-extrabold">{signedIn?.name}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="segmented">
            {(["today", "week"] as const).map((value) => (
              <button
                key={value}
                className={period === value ? "active" : ""}
                onClick={() => setPeriod(value)}
              >
                {value === "today" ? "Today" : "This Week"}
              </button>
            ))}
          </div>
          <Badge tone="green">Flat rate: {money(BILLING_CONFIG.commissionPerPiece)} per piece</Badge>
        </div>
      </div>

      {!signedIn?.isSalesPerson ? (
        <Card className="empty-state">
          Commission is earned by sales persons. You are not set as a sales person, so there is no
          commission to show.
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="metric p-4"><span>Orders</span><strong>{entries.length}</strong></Card>
            <Card className="metric p-4"><span>Pieces sold</span><strong>{pieces}</strong></Card>
            <Card className="metric p-4"><span>Commission</span><strong>{money(total)}</strong></Card>
          </div>
          <Card className="overflow-hidden">
            <div className="panel-title">Commission entries</div>
            {entries.length ? (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr><th>Posted</th><th>Order ID</th><th>Customer</th><th>Pieces</th><th>Rate</th><th>Commission</th></tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => {
                      const order = data.orders.find((item) => item.id === entry.orderId)
                      return (
                        <tr key={entry.orderId}>
                          <td>{new Date(entry.postedAt).toLocaleDateString("en-PH")}</td>
                          <td className="font-bold">{entry.orderId}</td>
                          <td>{order ? customerFor(data, order.customerId)?.name : "—"}</td>
                          <td>{entry.pieces}</td>
                          <td>{money(BILLING_CONFIG.commissionPerPiece)} / piece</td>
                          <td className="font-black text-green-800">{money(entry.amount)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr><td colSpan={5}>Total commission</td><td>{money(total)}</td></tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                No commission for this period. Commission is posted when your order is claimed and fully paid.
              </div>
            )}
          </Card>
          <p className="text-xs text-stone-500">
            You see only your own commission. The Admin sees every sales person's commission in the Admin Portal.
          </p>
        </>
      )}
    </div>
  )
}
