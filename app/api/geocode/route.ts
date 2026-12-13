import { badRequest, callGoogle, parseCoord } from "@/lib/google-maps-server"

const LANGS = new Set(["en", "ar", "tr", "fr", "de", "ur", "hi"])

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = parseCoord(searchParams.get("lat"), 90)
  const lng = parseCoord(searchParams.get("lng"), 180)
  if (lat === null || lng === null) return badRequest("lat and lng are required")

  const langParam = searchParams.get("lang") ?? "en"
  const language = LANGS.has(langParam) ? langParam : "en"

  return callGoogle("geocode", { latlng: `${lat},${lng}`, language }, 86400)
}
