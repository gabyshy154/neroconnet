import { QRCodeSVG } from "qrcode.react"
import { buildScanLink, getTotalPieces } from "../lib/billing"
import type { Order } from "../types"
import { Button } from "./ui"

/** The large, printable QR tag that goes with the job; staff scan this, not the small preview. */
export function QrTagPreview({
  order,
  customerName,
  onClose,
}: {
  order: Order
  customerName?: string
  onClose: () => void
}) {
  return (
    <div className="qr-tag-preview-backdrop" onClick={onClose}>
      <section
        className="qr-tag-preview qr-tag-print-view"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-tag-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="qr-tag-preview-header">
          <div>
            <span className="eyebrow">Production QR tag preview</span>
            <h2 id="qr-tag-title" className="mt-1 text-lg font-black">
              {order.id}
            </h2>
          </div>
          <Button type="button" tone="secondary" onClick={onClose}>
            Close
          </Button>
        </header>
        <div className="qr-tag-print-content">
          <QRCodeSVG
            value={buildScanLink(order.id)}
            size={220}
            level="M"
            title={`QR code for ${order.id}`}
            className="qr-tag-code"
          />
          <div className="qr-tag-details">
            <span className="eyebrow">Production order</span>
            <h2>{order.id}</h2>
            <p><strong>Customer</strong><span>{customerName ?? "Unknown customer"}</span></p>
            <p><strong>Pieces</strong><span>{getTotalPieces(order.lines)}</span></p>
            <p><strong>Deadline</strong><span>{order.deadline}</span></p>
          </div>
        </div>
        <div className="qr-tag-print-actions">
          <Button type="button" tone="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={() => window.print()}>
            Print QR tag
          </Button>
        </div>
      </section>
    </div>
  )
}
