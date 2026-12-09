"use client";

import { ConstellationGallery } from "@/components/ui/constellation-gallery";
import type { ConstellationItem } from "@/components/ui/constellation-gallery";

const settings = {
  autoplay: true,
  autoplayInterval: 8300,
  starSize: 85,
  drift: 10,
};

const PHOTOS = [
  { id: "retreats-fda52.firebasestorage.app/o/clay.png?alt=media&token=11586db1-1e7e-4bbc-845f-610f13cb7189", title: "Clay Utah", tags: ["Clay","Utah", "USA"] },
  { id: "retreats-fda52.firebasestorage.app/o/peaceful.png?alt=media&token=11c39738-430e-46b4-a758-992336da2ac2", title: "Peaceful Mind Centers", tags: ["Peaceful Mind Centers", "Beverly Hills", "Los Angeles"] },
  { id: "retreats-fda52.firebasestorage.app/o/polynesian_cultural_center_logo.jpg?alt=media&token=71ae07a3-8f03-4233-945c-9d295728e525", title: "Polynesian Cultural Center", tags: ["Hawaii", "USA"] },
  { id: "retreats-fda52.firebasestorage.app/o/reset.png?alt=media&token=7e8107cb-461e-4d14-a2b5-34c5d9ac3f1a", title: "Reset Room", tags: ["Reset Room","West Hollywood", "Los Angeles", "California"] },
  { id: "retreats-fda52.firebasestorage.app/o/azulik.jpg?alt=media&token=3f04b08e-12f4-4aa9-99c7-d6a68bac38df8", title: "Azulik", tags: ["Azulik", "Tulum", "Mexico"] },
  { id: "retreats-fda52.firebasestorage.app/o/om.png?alt=media&token=6498e851-d11a-4555-a172-1c53d1e60c19", title: "Om Jungle Medicine", tags: ["OM Jungle Medicine", "Guanacaste", "Costa Rica"] },
  { id: "retreats-fda52.firebasestorage.app/o/aqua.png?alt=media&token=6fff4a92-a878-4996-9926-09bb45ff27e5", title: "Aqua Fit", tags: ["Aqua Fit", "Dubai"] },
  {id: "retreats-fda52.firebasestorage.app/o/ayur.png?alt=media&token=3d99b705-11d4-4fcd-9cff-d9951d8aacbd", title: "Ayurveda", tags: ["Ayuryoga Retreat Center", "India"] },
  {id: "retreats-fda52.firebasestorage.app/o/muaythai.png?alt=media&token=57d4af1a-e091-412e-aa34-5117d74a490e", title: "Muay Thai", tags: ["KHONGSITTHA", "Muay Thai Academy", "Thailand"] },
  {id: "retreats-fda52.firebasestorage.app/o/sound.jpg?alt=media&token=96fc4e3c-1589-4b95-b3b2-15c9ecf6b0cf", title: "Sound Lab", tags: ["Sound Lab", "Music Production","Tulum"] },

];

const ITEMS: ConstellationItem[] = PHOTOS.map(({ id, title, tags }) => ({
  src: `https://firebasestorage.googleapis.com/v0/b/${id}`,
  alt: title,
  title,
  tags,
}));

const CCGATHER_URL = "https://ccgather.com/?utm_source=21st&utm_medium=component&utm_campaign=constellation_gallery";

export default function Demo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props };
  return (
    <section className="w-full bg-stone-50 px-4 py-14 text-stone-800 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center">

        {/* Heading */}
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lime-700">Around the world</p>
          <h2 className="font-serif text-3xl font-semibold text-stone-900 md:text-4xl">Our Partners</h2>
          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            The retreat centers, studios and healers we work with. Hover or tap a photo to see where they are.
          </p>
        </div>

        <ConstellationGallery
          items={ITEMS}
          autoplay={s.autoplay}
          autoplayInterval={s.autoplayInterval}
          starSize={s.starSize}
          drift={s.drift}
          className="w-full sm:min-h-[600px] lg:aspect-[20/10]"
        />

        <a
          href="/partners"
          className="mt-8 inline-flex items-center justify-center rounded-md border border-lime-700 bg-white px-6 py-2.5 text-sm font-semibold text-lime-700 transition-colors hover:bg-lime-700 hover:text-white"
        >
          View all partners
        </a>
      </div>
    </section>
  );
}