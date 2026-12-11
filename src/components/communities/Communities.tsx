import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Tent, Compass, Waves, Mountain, X } from 'lucide-react'

// Each card links to /communities/<slug>. Add an `image` URL to any community
// to show a photo at the top of its card instead of the tinted icon panel.
const COMMUNITIES = [
  {
    slug: 'retreat-hosts',
    name: 'Retreat Hosts',
    type: 'Professional',
    description:
      'For people who run retreats and retreat centers. Swap advice on venues, pricing, and filling your calendar.',
    icon: Tent,
    tint: 'bg-lime-100 text-lime-800',
    image: '',
  },
  {
    slug: 'retreat-guides',
    name: 'Retreat Guides',
    type: 'Professional',
    description:
      'For teachers, facilitators, and guides. Find hosts to work with and share what works in your sessions.',
    icon: Compass,
    tint: 'bg-amber-100 text-amber-800',
    image: '',
  },
  {
    slug: 'surfing',
    name: 'Surfing',
    type: 'Activity',
    description:
      'Surf retreats, breaks worth travelling for, and people to paddle out with wherever you land.',
    icon: Waves,
    tint: 'bg-sky-100 text-sky-800',
    image: '',
  },
  {
    slug: 'hiking',
    name: 'Hiking',
    type: 'Activity',
    description:
      'Trail retreats, route ideas, and hiking partners, from day walks to multi-day treks.',
    icon: Mountain,
    tint: 'bg-emerald-100 text-emerald-800',
    image: '',
  },
]

const TYPES = ['All', ...Array.from(new Set(COMMUNITIES.map((c) => c.type)))]

export default function Communities() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')

  const results = useMemo(() => {
    const term = search.trim().toLowerCase()
    return COMMUNITIES.filter((c) => {
      const matchesType = type === 'All' || c.type === type
      const matchesSearch =
        !term || `${c.name} ${c.type} ${c.description}`.toLowerCase().includes(term)
      return matchesType && matchesSearch
    })
  }, [search, type])

  const clearFilters = () => {
    setSearch('')
    setType('All')
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Type of community + search */}
      <header className="border-b border-stone-200 bg-white px-4 pb-10 pt-40 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Communities</h1>
          <p className="mt-3 max-w-xl text-stone-600">
            Find your people. Pick a type of community or search by name, then step into the room.
          </p>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center"
          >
            <div className="relative flex-1">
              <label htmlFor="community-search" className="sr-only">
                Search communities
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400"
              />
              <input
                id="community-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search communities"
                className="h-12 w-full rounded-lg border border-stone-300 bg-white pl-12 pr-11 text-base text-stone-800 shadow-sm transition placeholder:text-stone-400 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div role="group" aria-label="Type of community" className="flex flex-wrap gap-2">
              {TYPES.map((t) => {
                const active = type === t
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setType(t)}
                    className={
                      'h-12 rounded-lg px-5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700/40 ' +
                      (active
                        ? 'bg-lime-700 text-white shadow-sm'
                        : 'border border-stone-300 bg-white text-stone-700 hover:border-lime-700 hover:text-lime-800')
                    }
                  >
                    {t}
                  </button>
                )
              })}
            </div>
          </form>
        </div>
      </header>

      {/* Community cards */}
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="text-sm text-stone-500" aria-live="polite">
          {results.length} {results.length === 1 ? 'community' : 'communities'}
        </p>

        {results.length > 0 ? (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2">
            {results.map(({ slug, name, type: kind, description, icon: Icon, tint, image }) => (
              <li key={slug}>
                <Link
                  to={`/communities/${slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-900/5 transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700"
                >
                  {image ? (
                    <img src={image} alt="" loading="lazy" className="h-40 w-full object-cover" />
                  ) : (
                    <div className={`flex h-40 items-center justify-center ${tint}`}>
                      <Icon aria-hidden="true" className="h-14 w-14" strokeWidth={1.5} />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <span className="w-fit rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                      {kind}
                    </span>
                    <h2 className="mt-3 text-xl font-semibold group-hover:text-lime-800">{name}</h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                      {description}
                    </p>
                    <span className="mt-5 inline-flex h-10 w-fit items-center rounded-lg bg-lime-700 px-4 text-sm font-semibold text-white transition group-hover:bg-lime-800">
                      Enter room
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="font-semibold">No communities match your search.</p>
            <p className="mt-1 text-sm text-stone-500">Try a different word or show every type.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 h-10 rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 transition hover:border-lime-700 hover:text-lime-800"
            >
              Show all communities
            </button>
          </div>
        )}
      </main>
    </div>
  )
}