import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Navigation, Phone, Globe, Clock, Search, LocateFixed, Loader2 } from "lucide-react";

/*
 * Spas near me
 * ------------
 * Finds spas around the visitor, either from their device location or from a
 * city / ZIP they type in. Place data comes from OpenStreetMap:
 *   - Overpass API  -> the spas themselves
 *   - Nominatim     -> turns a typed city or ZIP into coordinates
 * Both are free public services with no API key. They are meant for light use.
 */

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const METERS_PER_MILE = 1609.34;
const RADIUS_OPTIONS = [5, 10, 25, 50]; // miles

const btnPrimary = "bg-lime-700 text-white hover:bg-lime-800 shadow-sm transition-colors";
const btnOutline = "border border-lime-700 bg-white text-lime-700 hover:bg-lime-50 transition-colors";

/* Distance between two points on the globe, in miles. */
function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function kindOf(tags: any) {
  if (tags.leisure === "sauna") return "Sauna";
  if (tags.amenity === "public_bath") return "Baths";
  if (tags.shop === "massage") return "Massage";
  return "Spa";
}

function addressOf(tags: any) {
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  return [street, tags["addr:city"], tags["addr:state"]].filter(Boolean).join(", ");
}

function websiteOf(tags: any) {
  const url = tags.website || tags["contact:website"];
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

/* Ask OpenStreetMap for spas within `miles` of a point. Returns them nearest first. */
async function fetchSpas(lat: number, lon: number, miles: number) {
  const around = `(around:${Math.round(miles * METERS_PER_MILE)},${lat},${lon})`;
  const overpassQuery = `
    [out:json][timeout:25];
    (
      nwr["leisure"="spa"]${around};
      nwr["amenity"="spa"]${around};
      nwr["shop"="massage"]${around};
      nwr["leisure"="sauna"]${around};
      nwr["amenity"="public_bath"]${around};
    );
    out center tags 200;
  `;
  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(overpassQuery),
  });
  if (!response.ok) throw new Error(`Spa search failed (${response.status})`);
  const data = await response.json();

  const seen = new Set<string>();
  return (data.elements || [])
    .map((el: any) => {
      const tags = el.tags || {};
      const placeLat = el.lat ?? el.center?.lat;
      const placeLon = el.lon ?? el.center?.lon;
      if (!tags.name || placeLat == null || placeLon == null) return null;
      return {
        id: `${el.type}-${el.id}`,
        name: tags.name,
        kind: kindOf(tags),
        address: addressOf(tags),
        phone: tags.phone || tags["contact:phone"] || "",
        website: websiteOf(tags),
        hours: tags.opening_hours || "",
        lat: placeLat,
        lon: placeLon,
        distance: milesBetween(lat, lon, placeLat, placeLon),
      };
    })
    .filter((spa: any) => {
      if (!spa) return false;
      // The same place is sometimes mapped twice (as a point and as a building).
      const key = `${spa.name.toLowerCase()}|${spa.lat.toFixed(3)}|${spa.lon.toFixed(3)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a: any, b: any) => a.distance - b.distance);
}

/* Turn "Austin, TX" or "10001" into coordinates. */
async function findPlace(text: string) {
  const response = await fetch(
    `${NOMINATIM_URL}?format=json&limit=1&q=${encodeURIComponent(text)}`
  );
  if (!response.ok) throw new Error(`Location search failed (${response.status})`);
  const results = await response.json();
  if (!results.length) return null;
  return {
    lat: parseFloat(results[0].lat),
    lon: parseFloat(results[0].lon),
    label: results[0].display_name,
  };
}

export function Spas() {
  const [radius, setRadius] = useState(10);
  const [placeText, setPlaceText] = useState("");
  const [origin, setOrigin] = useState<any>(null); // { lat, lon, label }
  const [spas, setSpas] = useState<any[]>([]);
  const [status, setStatus] = useState<"idle" | "locating" | "searching" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const busy = status === "locating" || status === "searching";

  const searchAround = async (point: any, miles: number) => {
    setOrigin(point);
    setStatus("searching");
    setErrorMessage("");
    try {
      setSpas(await fetchSpas(point.lat, point.lon, miles));
      setStatus("done");
    } catch (error) {
      console.error(error);
      setSpas([]);
      setErrorMessage("We couldn't load spas right now. Please try again in a moment.");
      setStatus("error");
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage("Your browser can't share your location. Type a city or ZIP code instead.");
      setStatus("error");
      return;
    }
    setStatus("locating");
    setErrorMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) =>
        searchAround(
          { lat: position.coords.latitude, lon: position.coords.longitude, label: "your location" },
          radius
        ),
      () => {
        setErrorMessage("We couldn't get your location. Allow location access, or type a city or ZIP code instead.");
        setStatus("error");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const searchTypedPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = placeText.trim();
    if (!text) return;
    setStatus("searching");
    setErrorMessage("");
    try {
      const place = await findPlace(text);
      if (!place) {
        setSpas([]);
        setErrorMessage(`We couldn't find "${text}". Try a city and state, or a ZIP code.`);
        setStatus("error");
        return;
      }
      await searchAround(place, radius);
    } catch (error) {
      console.error(error);
      setErrorMessage("We couldn't look up that place right now. Please try again in a moment.");
      setStatus("error");
    }
  };

  const changeRadius = (miles: number) => {
    setRadius(miles);
    if (origin) searchAround(origin, miles);
  };

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-800">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">

        {/* -------------------------------- Heading -------------------------------- */}
        <header className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lime-700">Relax close to home</p>
          <h1 className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">Events near me</h1>
          <p className="mt-4 text-stone-600">
            Find transformative events near you, from retreats to workshops to classes. Search by city, ZIP code, or your current location.
          </p>
        </header>

        {/* -------------------------------- Search --------------------------------- */}
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-stone-200 bg-white p-5 shadow-lg sm:p-6">
          <Button className={`w-full py-6 text-base ${btnPrimary}`} onClick={useMyLocation} disabled={busy}>
            {status === "locating" ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="mr-2 h-5 w-5" aria-hidden="true" />
            )}
            Use my location
          </Button>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-stone-400">
            <span className="h-px flex-1 bg-stone-200" /> or <span className="h-px flex-1 bg-stone-200" />
          </div>

          <form onSubmit={searchTypedPlace} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
              <Input
                type="text"
                aria-label="City or ZIP code"
                placeholder="City and state, or ZIP code"
                value={placeText}
                onChange={(e) => setPlaceText(e.target.value)}
                className="h-12 w-full pl-10"
              />
            </div>
            <Button type="submit" className={`h-12 px-6 ${btnOutline}`} disabled={busy || !placeText.trim()}>
              <Search className="mr-2 h-4 w-4" aria-hidden="true" /> Search
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-stone-500">Within</span>
            {RADIUS_OPTIONS.map((miles) => (
              <button
                key={miles}
                type="button"
                onClick={() => changeRadius(miles)}
                disabled={busy}
                aria-pressed={radius === miles}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                  radius === miles
                    ? "border-lime-700 bg-lime-700 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:border-lime-700 hover:text-lime-700"
                }`}
              >
                {miles} mi
              </button>
            ))}
          </div>
        </div>

        {/* -------------------------------- Results -------------------------------- */}
        <div className="mt-10" aria-live="polite">
          {status === "searching" && (
            <p className="flex items-center justify-center gap-2 text-stone-600">
              <Loader2 className="h-5 w-5 animate-spin text-lime-700" aria-hidden="true" /> Looking for spas…
            </p>
          )}

          {status === "error" && (
            <p className="mx-auto max-w-xl rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">
              {errorMessage}
            </p>
          )}

          {status === "done" && spas.length === 0 && (
            <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-center">
              <h2 className="font-serif text-2xl text-stone-900">No spas found within {radius} miles</h2>
              <p className="mt-2 text-stone-600">Try a wider distance or a different city.</p>
            </div>
          )}

          {status === "done" && spas.length > 0 && (
            <>
              <p className="mb-5 text-sm text-stone-500">
                {spas.length} {spas.length === 1 ? "place" : "places"} within {radius} miles of {origin?.label}
              </p>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {spas.map((spa) => (
                  <li key={spa.id} className="flex min-w-0 flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-lime-800">
                        {spa.kind}
                      </span>
                      <span className="whitespace-nowrap text-sm font-semibold text-stone-900">
                        {spa.distance < 0.1 ? "< 0.1" : spa.distance.toFixed(1)} mi
                      </span>
                    </div>

                    <h2 className="mt-3 break-words font-serif text-xl text-stone-900">{spa.name}</h2>

                    <div className="mt-3 space-y-2 text-sm text-stone-600">
                      {spa.address && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime-700" aria-hidden="true" /> {spa.address}
                        </p>
                      )}
                      {spa.hours && (
                        <p className="flex items-start gap-2">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-lime-700" aria-hidden="true" />
                          <span className="break-words">{spa.hours}</span>
                        </p>
                      )}
                      {spa.phone && (
                        <p className="flex items-start gap-2">
                          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-lime-700" aria-hidden="true" />
                          <a href={`tel:${spa.phone}`} className="hover:text-lime-700 hover:underline">{spa.phone}</a>
                        </p>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${spa.lat},${spa.lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex flex-1 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold ${btnPrimary}`}
                      >
                        <Navigation className="mr-1.5 h-4 w-4" aria-hidden="true" /> Directions
                      </a>
                      {spa.website && (
                        <a
                          href={spa.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex flex-1 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold ${btnOutline}`}
                        >
                          <Globe className="mr-1.5 h-4 w-4" aria-hidden="true" /> Website
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <p className="mt-12 text-center text-xs text-stone-400">
          Place data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-600">
            OpenStreetMap
          </a>{" "}
          contributors
        </p>
      </div>
    </div>
  );
}

export default Spas;