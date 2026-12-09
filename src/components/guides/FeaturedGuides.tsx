import { featuredGuides } from "../../data/guides";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

export function FeaturedGuides() {
  const navigate = useNavigate();

  return (
    <section className="py-16">
      <div className="container">
        {/* Heading row */}
        <div className="mb-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-retreat-ocean">
              Meet your people
            </p>
            <h2 className="font-serif text-2xl font-semibold text-lime-900 sm:text-3xl">
              Guides, Mentors &amp; Healers for your Retreats
            </h2>
          </div>
          <a
            href="https://retreatsaroundtheworld.net/retreatcenters"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-1 font-medium text-retreat-ocean transition-colors hover:text-retreat-forest"
          >
            View all
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </a>
        </div>

        {/* Guide cards */}
        <div className="flex flex-wrap justify-center gap-6">
          {featuredGuides.map((guide, index) => (
            <Card
              key={index}
              className="group w-full overflow-hidden rounded-2xl border-none shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-80"
            >
              <div className="aspect-[3/4] overflow-hidden bg-lime-900/10">
                <video
                  src={guide.image}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <CardContent className="p-4 text-center">
                <h3 className="font-serif text-lg font-semibold text-lime-900">
                  {guide.name}
                </h3>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to action */}
        <div className="mx-auto mt-16 max-w-3xl rounded-3xl bg-lime-50 px-6 py-12 text-center sm:px-12">
          <h2 className="font-serif text-3xl font-semibold text-lime-900 sm:text-4xl">
            Select the right guide for your retreat
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-lime-900/70">
            Do you need a mentor or a healer for your transformation? A
            compassionate massage therapist, a life coach or a plant-based
            chef?
          </p>
          <Button
            size="lg"
            className="mt-8 rounded-full px-8"
            onClick={() => navigate("/adminpage")}
          >
            Sign up as a Guest
          </Button>
        </div>
      </div>
    </section>
  );
}