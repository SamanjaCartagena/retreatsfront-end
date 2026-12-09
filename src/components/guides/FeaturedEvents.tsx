import { featuredEvents } from "../../data/events";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

// Keyframes for the marquee. Kept here so the component works without
// touching tailwind.config; move them into your global CSS if you prefer.
const marqueeCss = `
@keyframes featured-events-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-100%); }
}
.featured-events-group {
  animation: featured-events-scroll var(--marquee-duration, 40s) linear infinite;
}
/* Stop moving while someone is hovering or tabbing through the cards */
.featured-events-marquee:hover .featured-events-group,
.featured-events-marquee:focus-within .featured-events-group {
  animation-play-state: paused;
}
/* People who ask for less motion get a normal row they can scroll sideways */
@media (prefers-reduced-motion: reduce) {
  .featured-events-marquee { overflow-x: auto; }
  .featured-events-group { animation: none; }
  .featured-events-group[aria-hidden="true"] { display: none; }
}
`;

type EventItem = (typeof featuredEvents)[number];

function EventCards({ items, duplicate = false }: { items: EventItem[]; duplicate?: boolean }) {
  return (
    <div
      className="featured-events-group flex min-w-full shrink-0 justify-around"
      aria-hidden={duplicate ? "true" : undefined}
    >
      {items.map((event, index) => (
        <Card
          key={index}
          className="mr-6 w-72 shrink-0 overflow-hidden rounded-2xl border-none shadow-sm transition-shadow duration-300 hover:shadow-xl sm:w-80"
        >
          <div className="aspect-[3/4] overflow-hidden bg-lime-900/10">
            <video
              src={event.image}
              controls
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={duplicate ? -1 : undefined}
              className="h-full w-full object-cover"
            >
              Your browser does not support the video tag.
            </video>
          </div>
          <CardContent className="p-4">
            <h3 className="line-clamp-1 font-serif text-lg font-semibold text-lime-900">
              {event.name}
            </h3>
            <p className="mt-1 line-clamp-1 text-sm text-stone-600">
              Hosted by <span className="font-medium text-stone-800">{event.owner}</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function FeaturedEvents() {
  const navigate = useNavigate();

  // Roughly 8 seconds per card, so the speed feels the same however many events there are
  const duration = `${Math.max(featuredEvents.length * 8, 24)}s`;

  return (
    <section className="py-16">
      <style>{marqueeCss}</style>

      {/* Heading row */}
      <div className="container mb-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
        <h2 className="font-serif text-2xl font-semibold text-lime-900 sm:text-3xl">
          Featured Events
        </h2>
        <a
          href="https://retreatsaroundtheworld.net/retreatcenters"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex shrink-0 items-center gap-1 font-medium text-retreat-ocean transition-colors hover:text-retreat-forest"
        >
          View all
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>

      {/* Marquee: full width, fading out at both edges. The second group is a
          copy of the first so the loop has no visible seam. */}
      <div
        className="container featured-events-marquee flex overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        style={{ ["--marquee-duration" as string]: duration }}
      >
        <EventCards items={featuredEvents} />
        <EventCards items={featuredEvents} duplicate />
      </div>

      {/* Call to action */}
  
    </section>
  );
}