import { useMemo, useState } from "react";

// ---------------------------------------------------------------------------
// Sample jobs. Replace this list with your own data (an API call, Firestore,
// a JSON file) as long as each job keeps the same fields.
// ---------------------------------------------------------------------------
type Workplace = "Remote" | "Hybrid" | "On-site";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  workplace: Workplace;
  employment: "Full-time" | "Part-time" | "Contract";
  salary: string;
  posted: string; // YYYY-MM-DD
  skills: string[];
  description: string;
  applyUrl: string;
}

const JOBS: Job[] = [
  {
    id: "1",
    title: "Volunteer Horse Lagoon Foundation",
    company: "Horse Lagoon Foundation",
    location: "Malta",
    workplace: "On-site",
    employment: "Full-time",
    salary: "No Payment",
    posted: "2026-12-07",
    skills: ["Love for Horses"],
    description:
      "Do you love being immersed in nature? Do you love horses and adventure? If it's a yes, then this opportunity might be of interest to you! Horse Lagoon is offering a free stay in a cosy caravan and an experience with horses in Italy, in the vicinities of Perugia, where horses rescued from different situations roam freely."
,
    applyUrl: "https://www.horselagoonfoundation.com/",
  },
 
];

const WORKPLACES: Workplace[] = ["Remote", "Hybrid", "On-site"];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Splits what the person typed into separate lowercase words. */
const toWords = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

/** A job matches when every word typed appears somewhere in it. */
const matches = (job: Job, words: string[]) => {
  const haystack = [job.title, job.company, job.location, job.workplace, job.employment, job.description, ...job.skills]
    .join(" ")
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
};

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Marks the parts of `text` that match what was typed, like a highlighter pen. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, index) =>
        words.includes(part.toLowerCase()) ? (
          <mark key={index} className="rounded-sm bg-[#FFD84D] px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
}

/** Everything about one job. Shown beside the list on wide screens, under the row on phones. */
function JobDetails({ job, words }: { job: Job; words: string[] }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-[#0F2A2E]">{job.title}</h2>
      <p className="mt-1 text-[#0F2A2E]/70">
        {job.company} · {job.location}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
        <div>
          <dt className="text-[#0F2A2E]/60">Pay</dt>
          <dd className="mt-0.5 font-medium text-[#0F2A2E]">{job.salary}</dd>
        </div>
        <div>
          <dt className="text-[#0F2A2E]/60">Posted</dt>
          <dd className="mt-0.5 font-medium text-[#0F2A2E]">{formatDate(job.posted)}</dd>
        </div>
        <div>
          <dt className="text-[#0F2A2E]/60">Workplace</dt>
          <dd className="mt-0.5 font-medium text-[#0F2A2E]">{job.workplace}</dd>
        </div>
        <div>
          <dt className="text-[#0F2A2E]/60">Hours</dt>
          <dd className="mt-0.5 font-medium text-[#0F2A2E]">{job.employment}</dd>
        </div>
      </dl>

      <p className="mt-6 max-w-prose leading-relaxed text-[#0F2A2E]/85">
        <Highlight text={job.description} words={words} />
      </p>

      <h3 className="mt-6 text-sm font-medium text-[#0F2A2E]/60">Skills</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <li key={skill} className="rounded-md border border-[#0F2A2E]/15 px-2.5 py-1 text-sm text-[#0F2A2E]">
            <Highlight text={skill} words={words} />
          </li>
        ))}
      </ul>

      <a
        href={job.applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-[#0F2A2E] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#1B4449] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2A2E] focus-visible:ring-offset-2"
      >
        Apply for this job
      </a>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function JobSearch() {
  const [searchText, setSearchText] = useState("");
  const [workplace, setWorkplace] = useState<Workplace | "">("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const words = useMemo(() => toWords(searchText), [searchText]);
  const results = useMemo(
    () => JOBS.filter((job) => (workplace === "" || job.workplace === workplace) && matches(job, words)),
    [words, workplace]
  );

  // On wide screens there is always a job open: the one clicked, or else the first result.
  const openJob = results.find((job) => job.id === selectedId) ?? results[0];

  const hasFilters = searchText.trim() !== "" || workplace !== "";
  const clearAll = () => {
    setSearchText("");
    setWorkplace("");
    setSelectedId(null);
  };

  const resultSummary =
    results.length === 0
      ? "No jobs found"
      : `${results.length} ${results.length === 1 ? "job" : "jobs"}${
          searchText.trim() ? ` matching “${searchText.trim()}”` : ""
        }`;

  return (
    <div className="min-h-screen bg-[#F3F6F4] text-[#0F2A2E]">
      {/* Search header */}
      <header className="border-b border-[#0F2A2E]/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Find a job</h1>

          <form role="search" className="mt-6" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="job-search" className="sr-only">
              Search jobs
            </label>
            <div className="relative">
              {/* magnifying glass */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-[#0F2A2E]/50"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="job-search"
                type="search"
                autoComplete="off"
                placeholder="Job title, skill, company or city"
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setSelectedId(null);
                }}
                className="w-full rounded-xl border-2 border-[#0F2A2E] bg-white py-4 pl-14 pr-4 text-lg placeholder:text-[#0F2A2E]/45 focus:outline-none focus:ring-4 focus:ring-[#FFD84D]"
              />
            </div>

            {/* Workplace filter */}
            <fieldset className="mt-4">
              <legend className="sr-only">Workplace</legend>
              <div className="flex flex-wrap gap-2">
                {(["", ...WORKPLACES] as const).map((option) => {
                  const active = workplace === option;
                  return (
                    <label
                      key={option || "any"}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-[#0F2A2E] focus-within:ring-offset-2 ${
                        active
                          ? "border-[#0F2A2E] bg-[#0F2A2E] text-white"
                          : "border-[#0F2A2E]/25 bg-white text-[#0F2A2E] hover:border-[#0F2A2E]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="workplace"
                        className="sr-only"
                        checked={active}
                        onChange={() => {
                          setWorkplace(option);
                          setSelectedId(null);
                        }}
                      />
                      {option || "Any workplace"}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </form>
        </div>
      </header>

      {/* Results */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#0F2A2E]/70" role="status" aria-live="polite">
            {resultSummary}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-sm font-semibold underline underline-offset-4 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2A2E]"
            >
              Clear search
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-10 max-w-md">
            <h2 className="text-2xl font-semibold tracking-tight">
              Nothing matches “{searchText.trim() || workplace}”
            </h2>
            <p className="mt-2 text-[#0F2A2E]/70">
              Check the spelling, try a broader word such as “engineer”, or remove the workplace filter.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 rounded-lg bg-[#0F2A2E] px-5 py-2.5 font-semibold text-white hover:bg-[#1B4449] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2A2E] focus-visible:ring-offset-2"
            >
              Show all jobs
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* List of matching jobs */}
            <ul className="space-y-3">
              {results.map((job) => {
                const isOpenOnDesktop = openJob?.id === job.id;
                const isOpenOnPhone = selectedId === job.id;
                return (
                  <li key={job.id}>
                    <button
                      type="button"
                      aria-expanded={isOpenOnPhone}
                      onClick={() => setSelectedId(isOpenOnPhone ? null : job.id)}
                      className={`w-full rounded-xl border bg-white p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2A2E] focus-visible:ring-offset-2 ${
                        isOpenOnDesktop ? "lg:border-[#0F2A2E] lg:shadow-[4px_4px_0_0_#0F2A2E]" : ""
                      } ${isOpenOnPhone ? "border-[#0F2A2E]" : "border-[#0F2A2E]/15 hover:border-[#0F2A2E]/60"}`}
                    >
                      <span className="block text-lg font-semibold leading-snug">
                        <Highlight text={job.title} words={words} />
                      </span>
                      <span className="mt-1 block text-sm text-[#0F2A2E]/70">
                        <Highlight text={`${job.company} · ${job.location}`} words={words} />
                      </span>
                      <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <span className="font-medium">{job.salary}</span>
                        <span className="text-[#0F2A2E]/70">{job.workplace}</span>
                        <span className="text-[#0F2A2E]/70">{job.employment}</span>
                      </span>
                    </button>

                    {/* Phones and tablets: details open under the job that was tapped */}
                    {isOpenOnPhone && (
                      <div className="mt-2 rounded-xl border border-[#0F2A2E]/15 bg-white p-5 lg:hidden">
                        <JobDetails job={job} words={words} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Wide screens: details stay in view beside the list */}
            {openJob && (
              <aside className="hidden lg:block" aria-label="Job details">
                <div className="sticky top-6 rounded-xl border border-[#0F2A2E]/15 bg-white p-8">
                  <JobDetails job={openJob} words={words} />
                </div>
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}