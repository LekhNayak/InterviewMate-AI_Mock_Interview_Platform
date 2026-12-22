import { useEffect, useRef, useState } from "react";
import { useProfile } from "@/lib/queries";
import { toast } from "sonner";
import {
  Briefcase, Loader2, MapPin, Building2,
  TrendingUp, Search, ChevronLeft, ChevronRight
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;
const JOBS_PER_PAGE = 8;

interface Job {
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  matchScore?: number;
  matchedSkills?: string[];
  source?: string;
}

export default function JobFinder() {
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const { data: profile, isLoading: loadingSkills, isError: profileFailed } = useProfile();
  const skills = profile?.skills ?? [];
  const [page, setPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Below lg the jobs sit under the search: bring them into view when a search starts.
  useEffect(() => {
    if ((loading || hasSearched) && window.matchMedia("(max-width: 1023px)").matches) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loading, hasSearched]);
  // The server's cursor for the next batch, and the search it belongs to.
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [searched, setSearched] = useState({ role: "", location: "" });
  const noMoreFromApi = !nextCursor;

  const totalPages = Math.ceil(allJobs.length / JOBS_PER_PAGE);
  const jobs = allJobs.slice((page - 1) * JOBS_PER_PAGE, page * JOBS_PER_PAGE);
  const isLastLocalPage = page >= totalPages;

  useEffect(() => {
    if (profileFailed) toast.error("Failed to load profile");
  }, [profileFailed]);

  const requestBatch = async (query: { role: string; location: string }, cursor: string | null) => {
    const res = await fetch(`${API}/jobs/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ...query, cursor }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Failed to fetch jobs");
    return { jobs: data.jobs as Job[], nextCursor: (data.nextCursor as string | null) ?? null };
  };

  const handleSearch = async () => {
    if (!role.trim()) return toast.error("Enter a role");
    setLoading(true);
    setPage(1);
    const query = { role: role.trim(), location: location.trim() };
    try {
      const batch = await requestBatch(query, null);
      setAllJobs(batch.jobs);
      setNextCursor(batch.nextCursor);
      setSearched(query);
      setHasSearched(true);
      toast.success(`Found ${batch.jobs.length} jobs`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Server error");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (!isLastLocalPage) {
      setPage((p) => p + 1);
      return;
    }
    // At last local page: fetch more and append
    if (noMoreFromApi) return;
    setLoadingMore(true);
    try {
      // "Load more" continues the search that was run, even if the inputs changed since.
      const batch = await requestBatch(searched, nextCursor);
      setAllJobs((prev) => [...prev, ...batch.jobs]);
      setNextCursor(batch.nextCursor);
      const count = batch.jobs.length;
      // The last page may have had room left, then the new jobs already fill it.
      if (count > 0) setPage((p) => (allJobs.length % JOBS_PER_PAGE === 0 ? p + 1 : p));
      else toast.info("No more jobs found");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Server error");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    // From lg: two panels that fill the space below TopNav. Below lg: the search, then the jobs.
    <div className="flex flex-col lg:flex-row lg:h-full lg:overflow-hidden">

      {/* LEFT PANEL */}
      <div className="w-full lg:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-r border-gray-200 p-4 sm:p-6 flex flex-col gap-4 lg:overflow-y-auto">
        <h1 className="text-lg font-semibold text-gray-800">Find Jobs</h1>
        <p className="text-xs text-gray-400">Search jobs based on your skills</p>

        {/* Role Input */}
        <div>
          <label htmlFor="job-role" className="text-[11px] font-semibold text-gray-400 uppercase">
            Role
          </label>
          <input
            id="job-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Backend Developer"
            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm"
          />
        </div>

        {/* Location Filter */}
        <div>
          <label htmlFor="job-location" className="text-[11px] font-semibold text-gray-400 uppercase">
            Location
          </label>
          <div className="relative mt-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              id="job-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Mumbai, Remote"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Skills Display */}
        <div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase mb-1">
            Your Skills
          </p>
          {loadingSkills ? (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          ) : skills.length === 0 ? (
            <p className="text-xs text-gray-400">No skills found</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-600"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-black text-white text-sm px-5 py-2.5 rounded-xl hover:bg-gray-800 transition"
        >
          {loading ? (
            <Loader2 className="animate-spin h-4 w-4" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Search Jobs
        </button>
      </div>

      {/* RIGHT PANEL */}
      <div ref={resultsRef} className="flex-1 min-w-0 flex flex-col scroll-mt-2 bg-gray-50/40 lg:overflow-hidden">
        <div className="@container flex-1 min-h-0 p-4 sm:p-6 lg:overflow-y-auto">

          {!loading && !hasSearched && (
            <div className="flex flex-col items-center justify-center h-full min-h-64 text-gray-300">
              <Briefcase className="h-12 w-12 mb-2" />
              <p className="text-sm">No jobs yet</p>
            </div>
          )}

          {loading && (
            <div className="flex justify-center items-center h-full min-h-64">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}

          {!loading && hasSearched && jobs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full min-h-64 text-gray-400">
              <Briefcase className="h-10 w-10 mb-2 text-gray-300" />
              <p className="text-sm">No jobs found for this search</p>
            </div>
          )}

          {!loading && jobs.length > 0 && (
            <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-3">
              {jobs.map((job, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-3 hover:shadow-sm transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">
                        {job.title}
                      </h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Building2 className="h-3 w-3" /> {job.company}
                      </p>
                    </div>
                    {job.matchScore !== undefined && (
                      <div className="text-xs font-semibold text-green-600 flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {job.matchScore}%
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {job.location}
                  </p>

                  {job.matchedSkills && job.matchedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-600"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 text-xs font-medium text-black hover:underline"
                  >
                    View Job →
                  </a>
                  {job.source && (
                    <p className="text-[11px] text-gray-400">
                      {/* Himalayas' terms ask for a visible link back to them. */}
                      via{" "}
                      {job.source === "Himalayas" ? (
                        <a href="https://himalayas.app" target="_blank" rel="noreferrer" className="underline hover:text-gray-600">
                          Himalayas
                        </a>
                      ) : (
                        job.source
                      )}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {hasSearched && !loading && totalPages > 0 && (
          <div className="border-t border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 bg-white shrink-0">
            <span className="text-xs text-gray-400">
              Page {page} of {totalPages} &nbsp;·&nbsp; {allJobs.length} jobs
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <button
                onClick={handleNext}
                disabled={loadingMore || (isLastLocalPage && noMoreFromApi)}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                {loadingMore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <>Next <ChevronRight className="h-3.5 w-3.5" /></>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
