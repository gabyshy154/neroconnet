import { useEffect, useState } from "react"
import { FieldLabel } from "./ui"

// Same limits as the Customer Portal upload (paper, Design Upload constraints): PNG, JPG, or
// WebP, 10 MB maximum, resolution between 1000 × 1000 and 5000 × 5000 pixels.
const ACCEPT = "image/png,image/jpeg,image/webp"
const MAX_BYTES = 10 * 1024 * 1024
const MIN_PIXELS = 1000
const MAX_PIXELS = 5000

function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
      URL.revokeObjectURL(url)
    }
    image.onerror = () => {
      reject(new Error("The file could not be read as an image."))
      URL.revokeObjectURL(url)
    }
    image.src = url
  })
}

export interface DesignSelection {
  front?: File
  back?: File
}

/**
 * Staff attach the design the walk-in customer brought (phone, USB, Messenger, or email).
 * Display only in this mockup: the preview stays in the page and is not saved with the order.
 */
export function DesignUpload({
  value,
  onChange,
}: {
  value: DesignSelection
  onChange: (value: DesignSelection) => void
}) {
  const [error, setError] = useState("")

  const pick = async (side: keyof DesignSelection, file?: File) => {
    if (file && !ACCEPT.split(",").includes(file.type)) {
      setError("Use a PNG, JPG, or WebP file.")
      return
    }
    if (file && file.size > MAX_BYTES) {
      setError("The file is larger than 10 MB.")
      return
    }
    if (file) {
      try {
        const { width, height } = await readImageSize(file)
        const inRange = (pixels: number) => pixels >= MIN_PIXELS && pixels <= MAX_PIXELS
        if (!inRange(width) || !inRange(height)) {
          setError(
            `The image is ${width} × ${height} pixels. Use between 1000 × 1000 and 5000 × 5000 pixels so it prints clearly.`,
          )
          return
        }
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "The file could not be read as an image.")
        return
      }
    }
    setError("")
    onChange({ ...value, [side]: file })
  }

  return (
    <div>
      <FieldLabel>Design file</FieldLabel>
      <p className="mb-2 text-xs text-stone-500">
        Attach the design the customer brought (phone, USB, Messenger, or email). It is sent to the
        Admin Portal for Design Review. PNG, JPG, or WebP, up to 10 MB, 1000 × 1000 to 5000 × 5000 pixels.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <DesignSlot label="Front" file={value.front} onPick={(file) => void pick("front", file)} />
        <DesignSlot label="Back (optional)" file={value.back} onPick={(file) => void pick("back", file)} />
      </div>
      {error && <div className="alert-banner mt-2" role="alert">{error}</div>}
    </div>
  )
}

function DesignSlot({
  label,
  file,
  onPick,
}: {
  label: string
  file?: File
  onPick: (file?: File) => void
}) {
  const [preview, setPreview] = useState("")

  useEffect(() => {
    if (!file) {
      setPreview("")
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="rounded-lg border border-dashed border-stone-300 bg-stone-50 p-3">
      <span className="mb-2 block text-[11px] font-extrabold uppercase text-stone-600">{label}</span>
      {preview ? (
        <img
          src={preview}
          alt={`${label} design preview`}
          className="mb-2 h-28 w-full rounded bg-white object-contain"
        />
      ) : (
        <div className="mb-2 flex h-28 items-center justify-center rounded bg-white text-xs text-stone-400">
          No file attached
        </div>
      )}
      <div className="flex items-center gap-2">
        <label className="cursor-pointer rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-bold hover:bg-stone-100">
          {file ? "Replace" : "Choose file"}
          <input
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(event) => {
              onPick(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </label>
        {file && (
          <>
            <span className="min-w-0 flex-1 truncate text-xs text-stone-600" title={file.name}>
              {file.name}
            </span>
            <button
              type="button"
              className="text-xs font-bold text-red-800 underline"
              onClick={() => onPick(undefined)}
            >
              Remove
            </button>
          </>
        )}
      </div>
    </div>
  )
}
