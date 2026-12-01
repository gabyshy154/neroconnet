import { useEffect, useRef, useState } from "react"
import { Button, Card, FieldLabel, Input, Select } from "../components/ui"
import { OrderCard } from "../components/OrderCard"
import { STAGES } from "../components/billingView"
import { isReadyForClaim, parseScanLink, readyStatusFor } from "../lib/billing"
import {
  getCurrentProductionStage,
  getProductionBlockMessage,
  getProductionBlockReason,
  navigateToProductionScan,
  PRODUCTION_STATION_STORAGE_KEY,
} from "../lib/production"
import { useBillingStore } from "../store/billingStore"
import type { Stage, StageLogEntry } from "../types"

function readSavedStation(): Stage {
  const savedStation = window.localStorage.getItem(
    PRODUCTION_STATION_STORAGE_KEY,
  )
  return STAGES.find((stage) => stage === savedStation) ?? "Cutting"
}

export function ProductionScan({
  orderId,
  via,
}: {
  orderId: string
  via: StageLogEntry["via"]
}) {
  const data = useBillingStore((state) => state)
  const advanceOrderStage = useBillingStore((state) => state.advanceOrderStage)
  const [station, setStation] = useState<Stage>(readSavedStation)
  const [manualCode, setManualCode] = useState(orderId)
  // First use of this device (no saved station): show the picker before anything is completed.
  const [changingStation, setChangingStation] = useState(
    () => !window.localStorage.getItem(PRODUCTION_STATION_STORAGE_KEY),
  )
  const [showManual, setShowManual] = useState(via === "Manual entry")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState<{
    completedStage: Stage
    nextStage: string
  }>()

  const staff = data.staff.find((item) => item.id === data.signedInStaffId)
  const order = data.orders.find((item) => item.id === orderId)
  const currentStage = order ? getCurrentProductionStage(order) : undefined
  const blockReason = getProductionBlockReason(order, station)
  const blockMessage = blockReason
    ? getProductionBlockMessage(blockReason, currentStage)
    : ""
  const nextStage = currentStage === "Quality Control" && order
    ? readyStatusFor(order)
    : currentStage
      ? STAGES[STAGES.indexOf(currentStage) + 1]
      : ""

  useEffect(() => {
    window.localStorage.setItem(PRODUCTION_STATION_STORAGE_KEY, station)
  }, [station])

  useEffect(() => {
    setManualCode(orderId)
    setError("")
    setSuccess(undefined)
    autoCompletedFor.current = ""
  }, [orderId])

  const openManualOrder = () => {
    const parsedOrderId = parseScanLink(manualCode)
    if (!parsedOrderId) {
      setError(getProductionBlockMessage("unknown-order"))
      return
    }
    navigateToProductionScan(parsedOrderId, "Manual entry")
  }

  // Each station has its own device: scanning a tag completes the stage at once, with no
  // extra tap. The station match stops wrong orders, and a repeat scan finds the order already
  // at the next station, so it never advances twice.
  const autoCompletedFor = useRef("")
  useEffect(() => {
    if (changingStation || !order || !staff || blockReason) return
    if (autoCompletedFor.current === order.id) return
    autoCompletedFor.current = order.id
    completeStage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id, station, changingStation, staff?.id, blockReason])

  const completeStage = () => {
    if (!order || !currentStage || !staff || blockReason) return
    try {
      const updated = advanceOrderStage(order.id, station, staff.id, via)
      setSuccess({
        completedStage: currentStage,
        nextStage: isReadyForClaim(updated.status)
          ? updated.status
          : updated.stage ?? "the next stage",
      })
      setError("")
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not complete the production stage.",
      )
    }
  }

  return (
    <main className="scan-route-page">
      <Card className="scan-route-card p-4">
        <div>
          <span className="eyebrow">
            {via === "Phone scan" ? "Opened from the order's QR code" : "Opened by typing the Order ID"}
          </span>
          <h1 className="mt-1 text-2xl font-black">{order ? order.id : "Production Scan"}</h1>
        </div>

        {error && <div className="alert-banner" role="alert">{error}</div>}

        {!order ? (
          <div className="alert-banner" role="alert">
            {getProductionBlockMessage("unknown-order")}
          </div>
        ) : (
          <>
            <OrderCard
              order={order}
              data={data}
              showSimulateScan={false}
            />
            {success ? (
              <section className="scan-success" role="status" aria-live="polite">
                <span className="eyebrow">Stage complete</span>
                <h2>{success.completedStage} done.</h2>
                <p>
                  {success.completedStage} done. Moved to {success.nextStage}.
                </p>
                <span className="block text-xs text-stone-600">
                  Recorded automatically on scan: {staff?.name}, {station} station.
                </span>
                <strong>Scan the next order's QR code to continue.</strong>
              </section>
            ) : blockMessage ? (
              <div className="alert-banner" role="alert">{blockMessage}</div>
            ) : changingStation ? (
              <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-700" role="status">
                Choose this device's station, then press Done. The scanned order is completed at that station.
              </div>
            ) : (
              <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-700" role="status">
                Completing {currentStage} and moving to {nextStage}…
              </div>
            )}
          </>
        )}

        {/* Set once at the start of a shift; the phone remembers it. */}
        <section className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[.08em] text-stone-500">
                This device's station
              </span>
              <strong>{station}</strong>
              <span className="block text-xs text-stone-500">Signed in: {staff?.name ?? "Not signed in"}</span>
            </div>
            <Button type="button" tone="secondary" onClick={() => setChangingStation((value) => !value)}>
              {changingStation ? "Done" : "Change station"}
            </Button>
          </div>
          {changingStation && (
            <div className="mt-3">
              <FieldLabel>Production station</FieldLabel>
              <Select
                aria-label="Production station"
                className="scan-station-select"
                value={station}
                onChange={(event) => {
                  setStation(event.target.value as Stage)
                  setError("")
                }}
              >
                {STAGES.map((stage) => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </Select>
              <p className="mt-1 text-xs text-stone-500">
                Set once when the device is placed at its station. Every scan on this device completes that station's stage.
              </p>
            </div>
          )}
        </section>

        {!showManual ? (
          <button
            type="button"
            className="text-left text-xs font-bold text-[#4f5d3c] underline"
            onClick={() => setShowManual(true)}
          >
            QR code won't scan? Type the Order ID instead
          </button>
        ) : (
          <form
            className="scan-manual-form"
            onSubmit={(event) => {
              event.preventDefault()
              openManualOrder()
            }}
          >
            <div>
              <FieldLabel>QR Code / Number</FieldLabel>
              <Input
                aria-label="QR Code / Number"
                value={manualCode}
                onChange={(event) => {
                  setManualCode(event.target.value)
                  setError("")
                }}
                placeholder="Type Order ID or scan link"
                autoComplete="off"
              />
            </div>
            <Button type="submit" tone="secondary">
              Open order
            </Button>
          </form>
        )}
      </Card>
    </main>
  )
}
