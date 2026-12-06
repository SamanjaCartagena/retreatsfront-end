
import { useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { CategoryFilter } from "@/components/CategoryFilter";
import { RetreatCard } from "@/components/retreats/RetreatCard";
import { FeaturedDestinations } from "@/components/Destinations";
import { FeaturedCenters} from "@/components/centers/CenterDisplay";
import { FeaturedGuides } from "@/components/guides/FeaturedGuides";
import { Separator } from "@/components/ui/separator";
import EventManagerDemo from "@/components/ui/demo";
import { Partners } from "@/partners/Partners";
import Contact from "@/components/contact/Contact";
import DefaultFlightMultiRouteDemo from "@/components/ui/demoFlight";
import { FeaturedEvents } from "@/components/guides/FeaturedEvents";
const Index = () => {
 



  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <main className="flex-1">
        <Hero />
       
          
        <RetreatCard />
        <h1 className="text-3xl font-bold text-center mt-8 mb-4">Upcoming Events</h1>
        <Separator className="my-4" />
        
        <EventManagerDemo />
        <Partners/>
       <FeaturedCenters/>
       <FeaturedGuides/>
       <FeaturedEvents/>
       <DefaultFlightMultiRouteDemo />
        <Contact/>
      </main>
    </div>
  );
};

export default Index;
