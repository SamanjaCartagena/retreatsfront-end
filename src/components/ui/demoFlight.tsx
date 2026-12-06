"use client";

import {
  FlightMultiRoute,
  Map,
} from "@/components/ui/flightcn-flight-multi-route";
import FlightCardDemo from "@/components/ui/demoFlightCard";

const settings = {
  center: [28, 28] as [number, number],
  zoom: 1.2,
  waypoints: ["TPE", "DXB", "ZRH", "JFK"],
  showAirports: true,
  showLabel: true,
  hoverEffect: true,
};

export default function DefaultFlightMultiRouteDemo(
  props: Partial<typeof settings>,
) {
  const s = { ...settings, ...props };
  return (
    <div className="container flex min-h-screen flex-col bg-background">
      <div className="flex items-center justify-between px-4 py-2">
        <h1 className="text-left text-2xl font-bold text-foreground underline">
          Flight Deals and Routes
        </h1>
        <span className="text-right text-lg font-bold text-foreground">
          View All
        </span>
      </div>

      {/* The card and the map sit side by side as one group, centred in the
          space below the header. Below the lg breakpoint they stack. */}
      <div className="flex flex-1 flex-col items-center justify-center gap-8 p-8 lg:flex-row">
        <div className="shrink-0">
          <FlightCardDemo />
        </div>

        <div className="h-[500px] w-full max-w-4xl min-w-0 overflow-hidden rounded-lg border bg-background shadow-sm lg:flex-1">
          <Map center={s.center} zoom={s.zoom}>
            <FlightMultiRoute
              waypoints={s.waypoints}
              showAirports={s.showAirports}
              showLabel={s.showLabel}
              hoverEffect={s.hoverEffect}
              tripType="round-trip"
              lineStyle="solid"
              animate={{ duration: 9000 }}
            />
          </Map>
        </div>
      </div>
    </div>
  );
}

export { DefaultFlightMultiRouteDemo };