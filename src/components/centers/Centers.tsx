import React, { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import ReactPaginate from 'react-paginate';
import { Tag, MapPin, DollarSign, ChevronDown, X } from 'lucide-react';

import { db } from '../../firebase.js';
import PreviewCard from '@/components/ui/card-02';

/* -------------------------------------------------------------------------- */
/*  Filter options                                                             */
/* -------------------------------------------------------------------------- */

const CENTERS_PER_PAGE = 8;
const LEGACY_ROOM_SLOTS = 6;

const CENTER_TYPES = [
  { value: 'Meditation Center', label: 'Meditation Center' },
  { value: 'muay thai', label: 'Muay Thai Dojo' },
  { value: 'vegan', label: 'Vegan Retreat Center' },
  { value: 'spa', label: 'Spa' },
  { value: 'kongfu', label: 'Kong Fu' },
  { value: 'ancestral', label: 'Ancestral Healing' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'pilates', label: 'Pilates' },
  { value: 'coldplunge', label: 'Cold Plunge' },
  { value: 'lodge', label: 'Hunting Lodge' },
  { value: 'safari', label: 'Safari' },
];

/* Maximum nightly price choices; 0 means "any price". */
const PRICE_OPTIONS = [100, 200, 300, 500];

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina',
  'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados',
  'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina',
  'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia',
  'Cameroon', 'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia',
  'Comoros', 'Congo (Congo-Brazzaville)', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus',
  'Czechia (Czech Republic)', 'Democratic Republic of the Congo', 'Denmark', 'Djibouti',
  'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea',
  'Eritrea', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia',
  'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Holy See', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq',
  'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati',
  'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya',
  'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives',
  'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia',
  'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar (Burma)',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria',
  'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine', 'Panama',
  'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania',
  'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines',
  'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia',
  'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia',
  'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname',
  'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste',
  'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda',
  'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States of America', 'Uruguay',
  'Uzbekistan', 'Vanuatu', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe',
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const toNumber = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const normalize = (v: any) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

/*
 * The nightly price to show and filter on: the center's own price if it has one,
 * otherwise the cheapest room that charges per night. Returns 0 when there is none
 * (the card then says "Inquire").
 */
const nightlyPrice = (center: any): number => {
  const base = toNumber(center.price);
  if (base > 0) return base;

  let roomPrices: number[] = [];
  if (Array.isArray(center.rooms)) {
    // New listings: any number of rooms in a `rooms` array.
    roomPrices = center.rooms
      .filter((room: any) => room?.chargesPerNight)
      .map((room: any) => toNumber(room.pricePerNight));
  } else {
    // Old listings: centerRoom1Exists / centerNightRoom1 / priceRoom1 ...
    for (let n = 1; n <= LEGACY_ROOM_SLOTS; n += 1) {
      if (center[`centerRoom${n}Exists`] && center[`centerNightRoom${n}`]) {
        roomPrices.push(toNumber(center[`priceRoom${n}`]));
      }
    }
  }

  const priced = roomPrices.filter((p) => p > 0);
  return priced.length > 0 ? Math.min(...priced) : 0;
};

/*
 * Hosts type the center's type as free text, so match loosely: "Yoga retreat center"
 * and "yoga" both count as the "Yoga" filter.
 */
const matchesType = (center: any, selectedType: string): boolean => {
  if (!selectedType) return true;
  const stored = normalize(center.type1);
  if (!stored) return false;
  const option = CENTER_TYPES.find((t) => t.value === selectedType);
  const candidates = [selectedType, option?.label].map(normalize).filter(Boolean);
  return candidates.some((c) => stored.includes(c) || (stored.length >= 3 && c.includes(stored)));
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function Centers() {
  const [centers, setCenters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [selectedType, setSelectedType] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [maxPrice, setMaxPrice] = useState(0);
  const [pageNumber, setPageNumber] = useState(0);

  // Load every displayed center once; the filters below are applied in the browser.
  // (One simple query, so no Firestore composite indexes are needed.)
  useEffect(() => {
    window.scroll(0, 0);
    let cancelled = false;

    getDocs(query(collection(db, 'centers'), where('isDisplayed', '==', true)))
      .then((snapshot) => {
        if (cancelled) return;
        setCenters(snapshot.docs.map((doc) => ({ ...doc.data() })));
        setLoadError(false);
      })
      .catch((err) => {
        console.error('Error fetching retreat centers: ', err);
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCenters = useMemo(
    () =>
      centers.filter(
        (center) =>
          matchesType(center, selectedType) &&
          (selectedLocation === '' || center.location === selectedLocation) &&
          (maxPrice === 0 || nightlyPrice(center) <= maxPrice),
      ),
    [centers, selectedType, selectedLocation, maxPrice],
  );

  // A new filter can leave fewer pages than the one being viewed, so start again at page 1.
  useEffect(() => {
    setPageNumber(0);
  }, [selectedType, selectedLocation, maxPrice]);

  const pageCount = Math.ceil(filteredCenters.length / CENTERS_PER_PAGE);
  const firstOnPage = pageNumber * CENTERS_PER_PAGE;
  const visibleCenters = filteredCenters.slice(firstOnPage, firstOnPage + CENTERS_PER_PAGE);

  const filtersActive = selectedType !== '' || selectedLocation !== '' || maxPrice !== 0;
  const clearFilters = () => {
    setSelectedType('');
    setSelectedLocation('');
    setMaxPrice(0);
  };

  const selectCls =
    'w-full appearance-none rounded-xl border border-stone-300 bg-white py-3 pl-10 pr-10 text-sm text-stone-900 shadow-sm transition-colors hover:border-stone-400 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20';
  const filterLabelCls = 'mb-1.5 block text-left text-xs font-semibold uppercase tracking-widest text-stone-500';
  const chevron = (
    <ChevronDown
      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
      aria-hidden="true"
    />
  );

  return (
    <div className="bg-stone-50 text-stone-800">

      {/* ------------------------------- Search ------------------------------- */}
      <section className="px-4 pb-8 pt-4 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 md:text-3xl">
            Search for the perfect Retreat Center!
          </h2>

          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={filterLabelCls} htmlFor="center-type">Type</label>
                <div className="relative">
                  <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select
                    id="center-type"
                    className={selectCls}
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    <option value="">Any type</option>
                    {CENTER_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  {chevron}
                </div>
              </div>

              <div>
                <label className={filterLabelCls} htmlFor="center-location">Location</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select
                    id="center-location"
                    className={selectCls}
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                  >
                    <option value="">Any location</option>
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                  {chevron}
                </div>
              </div>

              <div>
                <label className={filterLabelCls} htmlFor="center-price">Price</label>
                <div className="relative">
                  <DollarSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select
                    id="center-price"
                    className={selectCls}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(toNumber(e.target.value))}
                  >
                    <option value={0}>Any price</option>
                    {PRICE_OPTIONS.map((price) => (
                      <option key={price} value={price}>Up to ${price} / night</option>
                    ))}
                  </select>
                  {chevron}
                </div>
              </div>
            </div>

            {filtersActive && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 hover:text-lime-800 hover:underline"
                >
                  <X className="h-4 w-4" aria-hidden="true" /> Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------- Results ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        {loading && <p className="py-10 text-center text-stone-500">Loading retreat centers…</p>}

        {!loading && loadError && (
          <p className="py-10 text-center text-stone-600">
            We couldn't load the retreat centers right now. Please refresh the page to try again.
          </p>
        )}

        {!loading && !loadError && filteredCenters.length === 0 && (
          <p className="py-10 text-center text-stone-600">
            {filtersActive
              ? 'No retreat centers match these filters. Try clearing one of them.'
              : 'No retreat centers have been listed yet.'}
          </p>
        )}

        {filteredCenters.length > 0 && (
          <p className="mb-5 text-sm text-stone-500">
            {filteredCenters.length} {filteredCenters.length === 1 ? 'retreat center' : 'retreat centers'}
          </p>
        )}

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCenters.map((center) => {
            const name = String(center.retreatCenterName ?? '');
            const price = nightlyPrice(center);
            const detailsLink = `/retreatcenterdetails/${center.id}`;
            return (
              // Grid rows stretch every item to the tallest card in the row; the classes
              // below pass that height down so each card fills it.
              <div key={center.id} className="flex min-w-0 flex-col">
                <h3 className="mb-2 truncate px-1 font-serif text-lg font-semibold text-stone-900" title={name}>
                  {name}
                </h3>
                <Link to={detailsLink} className="block flex-1 [&>*]:h-full">
                  <PreviewCard
                    image={center.pic1}
                    title={name.slice(0, 35)}
                    // PreviewCard expects a list of types and joins it with commas,
                    // so a plain string would be split into single letters.
                    type={center.type1 ? [String(center.type1)] : []}
                    location={center.location}
                    price={price > 0 ? price : 'Inquire'}
                    link={detailsLink}
                    month={center.month}
                    year={center.year}
                  />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-4 pb-4 pt-10">
          <ReactPaginate
            previousLabel={'Previous'}
            nextLabel={'Next'}
            pageCount={pageCount}
            forcePage={pageNumber}
            onPageChange={({ selected }) => setPageNumber(selected)}
            containerClassName={'paginationBttns'}
            previousLinkClassName={'previousBttn'}
          />
        </div>
      )}
    </div>
  );
}