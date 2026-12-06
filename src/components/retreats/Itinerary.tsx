import React from 'react';

function Itinerary({ itinerary }: { itinerary: string }) {
  const sections = itinerary
    .replace(/\\n/g, '\n') 
    .split(/(?=\bDays?\s*\d+)/i) 
    .map((section) => section.trim())
    .filter(Boolean);

  return (
    <ol className='relative ml-4 border-l-2 border-emerald-200 space-y-6 p-4'>
      {sections.map((section, i) => {
        // "Day 4: Hike to the falls" -> label "Day 4", text "Hike to the falls"
const match = section.match(
  /^Days?\s*(\d+(?:\s*(?:,|&|and|to|-|–)\s*\d+)*)\s*[:.\-–—]?\s*([\s\S]*)$/i
);
        // Anything before the first "Day N" is shown as a plain intro
        if (!match) {
          return (
            <li key={i} className='ml-6'>
              <p className='text-base text-gray-700 leading-relaxed whitespace-pre-line'>
                {section}
              </p>
            </li>
          );
        }

        return (
          <li key={i} className='ml-6'>
            <span className='absolute -left-[9px] mt-1.5 h-4 w-4 rounded-full bg-emerald-500 ring-4 ring-white' />
            <h3 className='text-sm font-semibold uppercase tracking-wide text-emerald-700'>
             {/\D/.test(match[1]) ? 'Days' : 'Day'} {match[1]}
            </h3>
            <p className='mt-1 text-base text-gray-700 leading-relaxed whitespace-pre-line'>
              {match[2]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export default Itinerary;