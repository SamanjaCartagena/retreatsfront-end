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
    <div className="container flex min-h-[600px]  w-full flex-col items-center justify-center gap-5 bg-transparent p-6">
      <div className="flex w-full max-w-4xl items-center justify-between px-4 py-2">
  <h1 className="text-left text-2xl font-bold text-foreground underline">
    Our Featured Partners
  </h1>
  <a
    href="/partners"
    className="text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
  >
    View All
  </a>
</div>
      <ConstellationGallery items={ITEMS} autoplay={s.autoplay} autoplayInterval={s.autoplayInterval} starSize={s.starSize} drift={s.drift} className="lg:aspect-[20/10] sm:min-h-[600px] w-full max-w-4xl" />
    
    </div>
  );
}
