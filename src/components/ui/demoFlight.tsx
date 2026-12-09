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
    <section className="w-full bg-white px-4 py-14 text-[#4b6f27] sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#4b6f27]/70">
            Getting there
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[black] md:text-4xl">
            Flight Deals and Routes
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[#4b6f27]/80">
            See how to reach your retreat and compare routes from around the world.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-[#4b6f27]" />
        </div>

        {/* The card and the map sit side by side as one group.
            Below the lg breakpoint they stack, card first. */}
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-stretch">
          <div className="flex shrink-0 items-center justify-center">
            <FlightCardDemo />
          </div>

          <div className="h-[360px] w-full min-w-0 overflow-hidden rounded-2xl border border-[#4b6f27]/30 bg-white shadow-lg sm:h-[500px] lg:flex-1">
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

        <div className="mt-8 text-center">
          <span className="inline-flex items-center justify-center rounded-md border border-[#4b6f27] bg-white px-6 py-2.5 text-sm font-semibold text-[#4b6f27]">
            View All
          </span>
        </div>
      </div>
    </section>
  );
}

export { DefaultFlightMultiRouteDemo };