import { Geist, Geist_Mono } from "next/font/google";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DisplayResult, RecommendResponse } from "../types/recommend";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Example queries users can click on
const EXAMPLE_QUERIES = [
  "Chill lo-fi for studying",
  "Songs like Kanye West",
  "Upbeat 2000s pop hits",
  "Dark ambient electronic",
  "Jazz with saxophone",
];

// Color mapping for genre badges
function getGenreColor(genre: string): string {
  const g = genre.toLowerCase();
  if (g.includes("pop")) return "from-pink-500/20 to-rose-500/20 text-pink-300 border-pink-500/20";
  if (g.includes("rock")) return "from-red-500/20 to-orange-500/20 text-red-300 border-red-500/20";
  if (g.includes("hip") || g.includes("rap")) return "from-amber-500/20 to-yellow-500/20 text-amber-300 border-amber-500/20";
  if (g.includes("jazz")) return "from-blue-500/20 to-indigo-500/20 text-blue-300 border-blue-500/20";
  if (g.includes("electronic") || g.includes("edm")) return "from-cyan-500/20 to-teal-500/20 text-cyan-300 border-cyan-500/20";
  if (g.includes("r&b") || g.includes("soul")) return "from-purple-500/20 to-violet-500/20 text-purple-300 border-purple-500/20";
  if (g.includes("country")) return "from-yellow-500/20 to-lime-500/20 text-yellow-300 border-yellow-500/20";
  if (g.includes("classical")) return "from-slate-400/20 to-gray-400/20 text-slate-300 border-slate-400/20";
  if (g.includes("metal")) return "from-zinc-500/20 to-neutral-500/20 text-zinc-300 border-zinc-500/20";
  if (g.includes("indie")) return "from-emerald-500/20 to-green-500/20 text-emerald-300 border-emerald-500/20";
  return "from-violet-500/20 to-purple-500/20 text-violet-300 border-violet-500/20";
}

// Format similarity as a match percentage
function formatMatch(similarity: number): number {
  // Lower distance = better match. Clamp between 0-100.
  // Typical pgvector L2 distances range 0-2 for normalized vectors
  const pct = Math.max(0, Math.min(100, Math.round((1 - similarity / 2) * 100)));
  return pct;
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<DisplayResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (query?: string) => {
    const term = query || searchTerm;
    if (!term.trim()) return;

    setSearchTerm(term);
    setIsLoading(true);
    setError("");
    setHasSearched(true);
    setCurrentQuery(term);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: term,
          filters: { limit: 10 },
        }),
      });

      if (!response.ok) {
        throw new Error(`Recommendation API error: ${response.status}`);
      }

      const data: RecommendResponse = await response.json();
      setResults(data.results);

      // Scroll to results after a small delay for animation
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    } catch (err) {
      console.error("Search error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div
      className={`${geistSans.variable} ${geistMono.variable} min-h-screen text-white relative`}
      style={{ fontFamily: "var(--font-geist-sans)" }}
    >
      {/* Ambient background glows */}
      <div
        className="ambient-glow"
        style={{
          width: "600px",
          height: "600px",
          background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)",
          top: "-200px",
          left: "-100px",
        }}
      />
      <div
        className="ambient-glow"
        style={{
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)",
          top: "30%",
          right: "-150px",
        }}
      />
      <div
        className="ambient-glow"
        style={{
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
          bottom: "10%",
          left: "20%",
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="flex flex-col items-center justify-center min-h-[85vh] px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-12"
          >
            {/* Logo / Icon */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                    />
                  </svg>
                </div>
                <div className="absolute -inset-2 rounded-3xl bg-gradient-to-br from-violet-600/20 to-pink-600/20 blur-xl -z-10" />
              </div>
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-4">
              <span className="gradient-text">Recommend Me</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/40 max-w-md mx-auto leading-relaxed">
              AI-powered music discovery. Describe a vibe, name an artist, or
              tell us what you&apos;re feeling.
            </p>
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="w-full max-w-2xl mx-auto mb-10"
          >
            <form onSubmit={handleSubmit} className="relative group">
              <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-violet-600/30 to-pink-600/30 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm" />
              <div className="relative flex items-center">
                <div className="absolute left-4 text-white/30">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="What do you want to listen to?"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input w-full pl-12 pr-32 py-4 text-base sm:text-lg bg-white/[0.04] rounded-2xl border border-white/[0.06] focus:border-white/[0.12] focus:outline-none text-white placeholder:text-white/25 transition-all duration-300"
                />
                <button
                  type="submit"
                  disabled={isLoading || !searchTerm.trim()}
                  className="absolute right-2 px-5 py-2.5 text-sm font-medium bg-gradient-to-r from-violet-600 to-pink-600 rounded-xl text-white hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />
                      <span>Searching</span>
                    </div>
                  ) : (
                    "Search"
                  )}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Example queries */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            className="flex flex-wrap justify-center gap-2 max-w-2xl"
          >
            {EXAMPLE_QUERIES.map((query) => (
              <button
                key={query}
                onClick={() => {
                  setSearchTerm(query);
                  handleSearch(query);
                }}
                className="px-4 py-2 text-sm text-white/40 bg-white/[0.03] border border-white/[0.06] rounded-full hover:bg-white/[0.06] hover:text-white/60 hover:border-white/[0.12] transition-all duration-300"
              >
                {query}
              </button>
            ))}
          </motion.div>
        </section>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="max-w-2xl mx-auto px-4 mb-8"
            >
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeleton */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto px-4 pb-20"
            >
              <div className="glass rounded-2xl p-6">
                <div className="h-6 w-48 bg-white/[0.06] rounded-lg mb-6 animate-shimmer" />
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02]"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white/[0.06] animate-shimmer flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 bg-white/[0.06] rounded animate-shimmer" />
                        <div className="h-3 w-1/3 bg-white/[0.04] rounded animate-shimmer" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {!isLoading && results.length > 0 && (
            <motion.div
              ref={resultsRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-3xl mx-auto px-4 pb-24"
            >
              <div className="glass rounded-2xl p-6 sm:p-8">
                {/* Results header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-white/90">
                      Results
                    </h2>
                    <p className="text-sm text-white/30 mt-1">
                      {results.length} songs for &ldquo;{currentQuery}&rdquo;
                    </p>
                  </div>
                  <span
                    className="text-xs font-mono text-white/20 px-3 py-1 rounded-full border border-white/[0.06]"
                  >
                    pgvector
                  </span>
                </div>

                {/* Song list */}
                <div className="space-y-2 stagger-children">
                  {results.map((result, index) => {
                    const matchPct = formatMatch(result.similarity);
                    return (
                      <motion.div
                        key={result.song.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: index * 0.06,
                          ease: "easeOut",
                        }}
                        className="group flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-300 cursor-default"
                      >
                        {/* Track number */}
                        <div className="w-8 text-center flex-shrink-0">
                          <span className="text-sm font-mono text-white/20 group-hover:text-white/40 transition-colors">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Album art placeholder */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0 group-hover:from-violet-500/30 group-hover:to-pink-500/30 transition-all duration-300">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-white/40 group-hover:text-white/60 transition-colors"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                            />
                          </svg>
                        </div>

                        {/* Song info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-white/90 truncate group-hover:text-white transition-colors">
                            {result.song.track_name}
                          </h3>
                          <p className="text-sm text-white/35 truncate">
                            {result.song.artists?.replace(/[\[\]"']/g, "")}
                            {result.song.album_name && (
                              <span className="text-white/20">
                                {" "}&middot; {result.song.album_name}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Genre tag */}
                        {result.song.track_genre && (
                          <span
                            className={`hidden sm:inline-flex px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r border ${getGenreColor(result.song.track_genre)}`}
                          >
                            {result.song.track_genre}
                          </span>
                        )}

                        {/* Match score */}
                        <div className="flex-shrink-0 text-right">
                          <div className="text-sm font-mono text-white/50 group-hover:text-white/70 transition-colors">
                            {matchPct}%
                          </div>
                          <div className="text-[10px] text-white/20 uppercase tracking-wider">
                            match
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state after search */}
        <AnimatePresence>
          {!isLoading && hasSearched && results.length === 0 && !error && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-md mx-auto px-4 text-center pb-20"
            >
              <div className="glass rounded-2xl p-10">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/[0.04] flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-white/20"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <p className="text-white/40 text-sm">
                  No songs found for that query. Try something different.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="text-center py-8 text-white/15 text-xs tracking-wide">
          <p>&copy; {new Date().getFullYear()} Recommend Me</p>
        </footer>
      </div>
    </div>
  );
}
