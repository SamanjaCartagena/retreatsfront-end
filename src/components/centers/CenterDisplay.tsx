import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';

import { db } from '../../firebase.js';
import { Button } from '../ui/button';

/** 8 centers: 4 on top, 4 on the bottom on desktop. */
const GALLERY_SIZE = 8;

interface GalleryCenter {
  id: string;
  name: string;
  location: string;
  image: string;
}

export function FeaturedCenters() {
  const navigate = useNavigate();
  const [centers, setCenters] = useState<GalleryCenter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getDocs(query(collection(db, 'centers'), where('isDisplayed', '==', true)))
      .then((snapshot) => {
        if (cancelled) return;
        const list = snapshot.docs
          .map((doc) => doc.data())
          // A gallery tile needs a photo and somewhere to link to.
          .filter((data) => data.pic1 && data.id)
          .slice(0, GALLERY_SIZE)
          .map((data) => ({
            id: String(data.id),
            name: String(data.retreatCenterName ?? ''),
            location: String(data.location ?? ''),
            image: String(data.pic1),
          }));
        setCenters(list);
      })
      .catch((err) => console.error('Error loading featured retreat centers: ', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Heading */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold text-lime-900 sm:text-2xl">
            Retreat Centers Around The World
          </h2>
          <Link
            to="/retreatcenters"
            className="shrink-0 font-medium text-retreat-ocean transition-colors hover:text-retreat-forest"
          >
            View all
          </Link>
        </div>

        {/* Gallery: 2 across on phones, 4 across (4 on top, 4 on the bottom) on desktop */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {loading &&
            Array.from({ length: GALLERY_SIZE }, (_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-stone-200" />
            ))}

          {!loading &&
            centers.map((center) => (
              <Link
                key={center.id}
                to={`/retreatcenterdetails/${center.id}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700 focus-visible:ring-offset-2"
              >
                <img
                  src={center.image}
                  alt={center.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {/* Dark fade so the name stays readable on any photo */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
                  <h3 className="truncate font-serif text-base font-semibold text-white sm:text-lg" title={center.name}>
                    {center.name}
                  </h3>
                  {center.location && (
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-white/85 sm:text-sm">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {center.location}
                    </p>
                  )}
                </div>
              </Link>
            ))}
        </div>

        {!loading && centers.length === 0 && (
          <p className="py-6 text-center text-stone-500">Retreat centers are coming soon.</p>
        )}

        {/* Host sign-up */}
        <div className="mt-12">
          <h2 className="text-4xl">Sign up your Retreat Venue</h2>
          <p className="mt-6 max-w-3xl">
            Do you own or manage a venue, Airbnb, retreat center, boutique hotel, resort, or other
            unique property that would be perfect for retreats and group experiences? Add your
            property to Retreats Around The World and connect with retreat leaders, event
            organizers, wellness professionals, and travelers searching for inspiring places around
            the world.
          </p>
          <Button className="mt-4" onClick={() => navigate('/adminpage')}>
            Sign up as a Host to Add
          </Button>
        </div>
      </div>
    </section>
  );
}