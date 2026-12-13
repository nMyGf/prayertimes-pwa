import { badRequest, callGoogle, parseCoord } from "@/lib/google-maps-server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = parseCoord(searchParams.get("lat"), 90)
  const lng = parseCoord(searchParams.get("lng"), 180)
  if (lat === null || lng === null) return badRequest("lat and lng are required")

  const tsParam = Number(searchParams.get("timestamp"))
  const now = Math.floor(Date.now() / 1000)
  // Only allow a window around today; round to the hour so responses cache.
  const timestamp = Number.isInteger(tsParam) && Math.abs(tsParam - now) < 400 * 86400 ? tsParam : now
  const hour = Math.floor(timestamp / 3600) * 3600

  return callGoogle("timezone", { location: `${lat},${lng}`, timestamp: String(hour) }, 3600)
}
