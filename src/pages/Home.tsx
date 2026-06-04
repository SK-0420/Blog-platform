import React, { useState, useEffect, MouseEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  Sparkles, 
  ArrowRight, 
  PenSquare, 
  Filter, 
  RefreshCcw, 
  MessageSquare,
  Bookmark,
  ChevronRight,
  TrendingUp,
  SlidersHorizontal
} from "lucide-react";
import api from "../lib/api";
import { BlogPost, User } from "../types";
import BlogCard from "../components/BlogCard";

interface HomeProps {
  user: User | null;
  onLikeToggle: (postId: string) => Promise<any>;
  likedPosts: string[];
}

export default function Home({ user, onLikeToggle, likedPosts }: HomeProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Record<string, number>>({});
  
  // States derived from searchParams
  const searchQ = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "All";
  const selectedTag = searchParams.get("tag") || "";

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [searchQ, selectedCategory, selectedTag]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      let url = "/api/blogs?status=published";
      if (searchQ) url += `&search=${encodeURIComponent(searchQ)}`;
      if (selectedCategory && selectedCategory !== "All") url += `&category=${encodeURIComponent(selectedCategory)}`;
      if (selectedTag) url += `&tag=${encodeURIComponent(selectedTag)}`;

      const response = await api.get(url);
      setPosts(response.data);
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/api/categories");
      setCategories(response.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleClearFilters = () => {
    setSearchParams({});
  };

  const handleCategorySelect = (category: string) => {
    if (category === "All") {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("category");
      setSearchParams(newParams);
    } else {
      setSearchParams({ category });
    }
  };

  const handleLikeClick = async (e: React.MouseEvent, postId: string) => {
    e.preventDefault();
    e.stopPropagation();
    await onLikeToggle(postId);
    // Refresh posts to trigger live count update
    fetchPosts();
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/20 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      
      {/* 1. Hero Section */}
      {!searchQ && selectedCategory === "All" && !selectedTag && (
        <section className="relative overflow-hidden bg-white dark:bg-gray-900 border-b border-gray-150 dark:border-gray-800 transition-colors py-12 md:py-20 lg:py-24">
          
          {/* Subtle background gradient bubbles */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-violet-400/10 dark:bg-violet-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-indigo-400/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              
              {/* Left Column Copy */}
              <div className="lg:col-span-7 text-left space-y-6">
                
                {/* Promo Badge */}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-900/40 text-xs font-semibold rounded-full shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  No-code Writing Companion Added
                </span>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]">
                  Share Your Ideas <br />
                  <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 dark:from-violet-400 dark:to-indigo-450 bg-clip-text text-transparent">
                    With The World
                  </span>
                </h1>

                <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl leading-relaxed">
                  Create, publish and engage with amazing content from around the world. Write articles equipped with Gemini AI research.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Link
                    to={user ? "/create" : "/register"}
                    className="px-8 py-3.5 rounded-full text-base font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
                  >
                    <PenSquare className="w-5 h-5" />
                    Start Writing
                    <ArrowRight className="w-4.5 h-4.5" />
                  </Link>
                  <Link
                    to="/register"
                    className="px-8 py-3.5 rounded-full text-base font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-150 dark:hover:bg-gray-750 text-center transition"
                  >
                    Join the Community
                  </Link>
                </div>

                {/* Micro Stats */}
                <div className="grid grid-cols-3 gap-6 pt-5 max-w-sm border-t border-gray-100 dark:border-gray-800">
                  <div>
                    <span className="block text-2xl font-bold">14k+</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Global Readers</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold">4.2k+</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Stories Written</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold">99.8%</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Uptime Feed</span>
                  </div>
                </div>

              </div>

              {/* Right Column Workspace Illustration */}
              <div className="lg:col-span-5 relative flex justify-center">
                
                {/* Premium abstract laptop/workspace layout inside a mock viewport card */}
                <div className="w-full max-w-[420px] rounded-3xl bg-gradient-to-tr from-violet-650/10 to-indigo-650/10 border border-gray-200 dark:border-gray-800 p-4 shadow-xl shadow-indigo-500/5 relative overflow-hidden backdrop-blur-sm">
                  
                  <div className="rounded-2xl overflow-hidden shadow-2xl bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-850 p-5 space-y-4">
                    
                    {/* Mock editor card elements */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-400"></span>
                        <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                        <span className="w-3 h-3 rounded-full bg-green-400"></span>
                      </div>
                      <span className="text-[10px] font-mono text-gray-400 bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded-md">Draft saved</span>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="h-2 w-1/4 rounded bg-violet-200 dark:bg-violet-900"></div>
                      <div className="h-6 w-3/4 rounded-md bg-gray-200 dark:bg-gray-800 font-bold"></div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="h-3 w-full rounded bg-gray-100 dark:bg-gray-900"></div>
                      <div className="h-3 w-11/12 rounded bg-gray-100 dark:bg-gray-900"></div>
                      <div className="h-3 w-5/6 rounded bg-gray-100 dark:bg-gray-900"></div>
                    </div>

                    {/* AI Prompt simulator box */}
                    <div className="rounded-xl border border-violet-100 dark:border-violet-905 bg-violet-50/50 dark:bg-violet-950/20 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-semibold text-xs animate-pulse">
                        <Sparkles className="w-3.5 h-3.5 fill-current" />
                        AI Outline Assistant active
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 italic">"Generate key architectural talking points for React 19 compiling..."</p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex gap-2">
                        <span className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-800"></span>
                        <div className="space-y-1">
                          <div className="h-1.5 w-12 rounded bg-gray-300 dark:bg-gray-700"></div>
                          <div className="h-1 w-8 rounded bg-gray-200 dark:bg-gray-800"></div>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-full text-[11px] font-bold text-white bg-violet-600">Publish post</span>
                    </div>

                  </div>

                </div>

              </div>

            </div>
          </div>

        </section>
      )}

      {/* 2. Main Blog feed Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        
        {/* Row Filters title */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-600" />
              {searchQ 
                ? `Search results for "${searchQ}"` 
                : selectedCategory !== "All" 
                  ? `${selectedCategory} Stories`
                  : selectedTag
                    ? `Tagged with #${selectedTag}`
                    : "Featured Stories"
              }
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {searchQ 
                ? `Found ${posts.length} articles matching keywords` 
                : "Explore editorial insights from engineers and writers directly."
              }
            </p>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleCategorySelect("All")}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                selectedCategory === "All"
                  ? "bg-gray-900 border-gray-900 text-white dark:bg-gray-100 dark:border-gray-100 dark:text-gray-900"
                  : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400"
              }`}
            >
              All Articles
            </button>
            <button
              onClick={() => handleCategorySelect("Tech")}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                selectedCategory === "Tech"
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/10"
                  : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400"
              }`}
            >
              Tech ({categories["Tech"] || 0})
            </button>
            <button
              onClick={() => handleCategorySelect("Design")}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                selectedCategory === "Design"
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/10"
                  : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400"
              }`}
            >
              Design ({categories["Design"] || 0})
            </button>
            <button
              onClick={() => handleCategorySelect("Writing")}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                selectedCategory === "Writing"
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/10"
                  : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400"
              }`}
            >
              Writing ({categories["Writing"] || 0})
            </button>
          </div>
        </div>

        {/* Clean Filter Reset alerts */}
        {(searchQ || selectedCategory !== "All" || selectedTag) && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/15 border border-violet-100 dark:border-violet-900/40 text-sm text-violet-700 dark:text-violet-400 mb-8 self-start">
            <span>Filtered Feed:</span>
            <div className="flex gap-1">
              {searchQ && <span className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/50 font-bold">Search: {searchQ}</span>}
              {selectedCategory !== "All" && <span className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/50 font-bold">Category: {selectedCategory}</span>}
              {selectedTag && <span className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/50 font-bold">Tag: #{selectedTag}</span>}
            </div>
            <button 
              onClick={handleClearFilters}
              className="ml-auto underline font-semibold text-xs cursor-pointer hover:text-violet-900 dark:hover:text-violet-200"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Loading/Skeleton Feed */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border border-gray-100 dark:border-gray-850 p-5 space-y-4 bg-white dark:bg-gray-900/40">
                <div className="w-full aspect-[16/10] bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse"></div>
                <div className="h-4 w-1/3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                <div className="space-y-2">
                  <div className="h-6 w-5/6 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                  <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                  <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-850">
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse"></div>
                    <div className="w-20 h-4 bg-gray-200 dark:bg-gray-800 rounded my-auto animate-pulse"></div>
                  </div>
                  <div className="w-10 h-6 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          /* Empty state */
          <div className="py-20 text-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-850 flex items-center justify-center text-gray-400 dark:text-gray-600 mx-auto">
              <Filter className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold">No articles found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                We couldn't find any published columns matching your exact criteria. Try broadening your keywords!
              </p>
            </div>
            <button
              onClick={handleClearFilters}
              className="px-5 py-2 rounded-full border border-gray-200 dark:border-gray-800 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-gray-850 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Real Blog grids */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <BlogCard
                key={post.id}
                post={post}
                onLikeToggle={handleLikeClick}
                likedByUser={likedPosts.includes(post.id)}
              />
            ))}
          </div>
        )}

      </section>

    </div>
  );
}
