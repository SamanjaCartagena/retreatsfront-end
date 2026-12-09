import React from 'react'
import { Leaf, Users, BookOpen } from 'lucide-react';
import EcoRetreatCenters from './EcoRetreatCenters.js';

function EcoTourism() {
  const pic='https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/eco.png?alt=media&token=83ab2674-8ab7-4c7e-b259-2a1bc01db987'
  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-800">

      {/* Banner image, with a soft fade into the page at the bottom */}
      <div className="relative h-[40vh] min-h-[280px] w-full overflow-hidden md:min-h-[400px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${pic})` }}
          role="img"
          aria-label="Eco tourism"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-stone-50 to-transparent" />
      </div>

      {/* Page heading */}
      <header className="mx-auto max-w-3xl px-4 pt-8 text-center sm:px-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#4b6f27]">Travel with purpose</p>
        <h1 className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">Eco Tourism</h1>
        <div className="mx-auto mt-6 h-px w-24 bg-[#4b6f27]" />
      </header>

      {/* What is eco-tourism? */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <h2 className="mb-4 flex items-center gap-2.5 font-serif text-2xl text-stone-900 sm:text-3xl">
            <Leaf className="h-6 w-6 shrink-0 text-[#4b6f27]" aria-hidden="true" />
            What is eco-tourism?
          </h2>
          <p className="text-lg font-medium leading-relaxed text-[#4b6f27]">
            Ecotourism is responsible travel to natural areas that protects the environment, supports local communities, and educates travelers!
          </p>
          <p className="mt-4 leading-relaxed text-stone-700">
            Ecotourism focuses on protecting the places people visit.
            When travelers support conservation efforts and local communities,
            their experiences can become connected to something larger than themselves.
            Knowing that a journey contributes to protecting wildlife, ecosystems, or local livelihoods
            can create a deeper sense of purpose and responsibility.
          </p>

          {/* The three ideas from the definition above */}
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            <li className="rounded-xl bg-stone-50 p-5 text-center">
              <Leaf className="mx-auto h-7 w-7 text-[#4b6f27]" aria-hidden="true" />
              <p className="mt-3 font-semibold text-stone-900">Protects the environment</p>
            </li>
            <li className="rounded-xl bg-stone-50 p-5 text-center">
              <Users className="mx-auto h-7 w-7 text-[#4b6f27]" aria-hidden="true" />
              <p className="mt-3 font-semibold text-stone-900">Supports local communities</p>
            </li>
            <li className="rounded-xl bg-stone-50 p-5 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-[#4b6f27]" aria-hidden="true" />
              <p className="mt-3 font-semibold text-stone-900">Educates travelers</p>
            </li>
          </ul>
        </div>
      </section>

      {/* The list of eco retreat centers (unchanged) */}
      <div className="pb-16">
        <EcoRetreatCenters/>
      </div>
    </div>
  )
}

export default EcoTourism