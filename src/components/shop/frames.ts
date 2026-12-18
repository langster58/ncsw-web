// Turns photos and videos into small JPEG frames before upload (keeps each request well
// under the hosting limit and the model's image size).
const MAX = 1600

function toJpeg(src: CanvasImageSource, w: number, h: number): Promise<Blob> {
  const scale = Math.min(1, MAX / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.round(w * scale)
  c.height = Math.round(h * scale)
  c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height)
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('frame failed'))), 'image/jpeg', 0.82))
}

export async function imageFrame(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  return toJpeg(bmp, bmp.width, bmp.height)
}

// About one still every 1.5 seconds, at most `limit`, spread over the whole clip.
export async function videoFrames(file: File, limit = 8): Promise<Blob[]> {
  const url = URL.createObjectURL(file)
  const v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.src = url
  await new Promise<void>((ok, no) => {
    v.onloadedmetadata = () => ok()
    v.onerror = () => no(new Error('This video could not be read'))
  })
  const dur = v.duration || 0
  const n = Math.max(1, Math.min(limit, Math.floor(dur / 1.5)))
  const out: Blob[] = []
  for (let i = 0; i < n; i++) {
    v.currentTime = ((i + 0.5) * dur) / n
    await new Promise<void>((ok) => (v.onseeked = () => ok()))
    out.push(await toJpeg(v, v.videoWidth, v.videoHeight))
  }
  URL.revokeObjectURL(url)
  return out
}

export function videoStill(v: HTMLVideoElement): Promise<Blob> {
  return toJpeg(v, v.videoWidth, v.videoHeight)
}
