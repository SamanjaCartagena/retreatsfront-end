import { featuredProperties } from "../../data/properties";
import { Card, CardContent } from "@/components/ui/card";
import {Button} from '../ui/button'
import { useNavigate, Link } from "react-router-dom";

export function FeaturedProperties() {
  const navigate=useNavigate()
  const admin =()=>{
    navigate('/adminpage')
  }
  
  
  return (
    <section className="w-full bg-stone-50 px-4 py-14 text-stone-800 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#4b6f27]">Sanctuaries</p>
          <h2 className="font-serif text-2xl font-semibold leading-snug text-stone-900 md:text-3xl">
            Start a new life anywhere in the world with a property/job or a business.
          </h2>
          <div className="mx-auto mt-6 h-px w-24 bg-[#4b6f27]" />
        </div>

        {/* Property cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((destination, index) => (
            <Link to={`${destination.url_name}`} key={index} className="group block">
              <Card className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                <div className="relative aspect-video overflow-hidden bg-stone-200">
                  <video
                    src={destination.image}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    autoPlay
                    muted
                    loop
                    playsInline
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                  <h3 className="absolute inset-x-0 bottom-0 p-4 font-serif text-xl font-semibold text-white">
                    {destination.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-[#4b6f27]">
                  <span>Explore</span>
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Sign up your venue */}
        <div className="mt-14 rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:p-10">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 md:text-3xl">Sign up your Retreat Venue</h2>
          <p className="mx-auto mt-4 max-w-3xl leading-relaxed text-stone-600">Do you own or manage a venue, Airbnb, retreat center, boutique hotel, resort, or other unique property that would be perfect for retreats and group experiences? Add your property to Retreats Around The World and connect with retreat leaders, event organizers, wellness professionals, and travelers searching for inspiring places around the world.</p>
          <Button className="mt-6 bg-[#4b6f27] px-8 py-6 text-base font-semibold text-white transition-colors hover:bg-[#4b6f27]/90" onClick={admin}>Sign up as a Host to Add</Button>
        </div>
      </div>
    </section>
  );
}