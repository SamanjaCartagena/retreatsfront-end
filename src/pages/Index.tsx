
import { useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { CategoryFilter } from "@/components/CategoryFilter";
import { RetreatCard } from "@/components/retreats/RetreatCard";
import { FeaturedCenters} from "@/components/centers/CenterDisplay";
import { FeaturedGuides } from "@/components/guides/FeaturedGuides";
import { Separator } from "@/components/ui/separator";
import EventManagerDemo from "@/components/ui/demo";
import Contact from "@/components/contact/Contact";
import DefaultFlightMultiRouteDemo from "@/components/ui/demoFlight";
import { FeaturedEvents } from "@/components/guides/FeaturedEvents";
import Demo from "@/components/ui/demoGallery";
const Index = () => {
 



  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <main className="flex-1">
        <Hero />
       
          
        <RetreatCard />
        <Separator className="my-4" />
        
        <EventManagerDemo />
        <Demo/>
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
