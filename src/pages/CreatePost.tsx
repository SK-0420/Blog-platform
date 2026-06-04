import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { 
  Sparkles, 
  ArrowLeft, 
  FileText, 
  Image as ImageIcon, 
  Save, 
  Send, 
  Check, 
  Plus, 
  SlidersHorizontal,
  ChevronRight,
  Eye,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import { User, BlogPost } from "../types";
import AICopilotModal from "../components/AICopilotModal";

interface CreatePostProps {
  user: User | null;
}

// Curated stunning stock cover backgrounds for quick selection
const STOCK_COVERS = [
  { name: "Code Studio", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800" },
  { name: "Creator Desk", url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800" },
  { name: "Journal & Fountain Pen", url: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800" },
  { name: "Server Terminal & Hardware", url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800" },
  { name: "Minimal Abstract Paint", url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=800" }
];

export default function CreatePost({ user }: CreatePostProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  // Core post form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Tech");
  const [tagsInput, setTagsInput] = useState("");
  const [featuredImage, setFeaturedImage] = useState(STOCK_COVERS[0].url);
  const [isDraft, setIsDraft] = useState(false);

  // States
  const [loading, setLoading] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (editId) {
      fetchEditDetails();
    }
  }, [editId, user]);

  const fetchEditDetails = async () => {
    setFetchingDetails(true);
    try {
      const response = await api.get(`/api/blogs/${editId}`);
      const { post } = response.data;
      setTitle(post.title);
      setDescription(post.description);
      setContent(post.content);
      setCategory(post.category);
      setTagsInput(post.tags?.join(", ") || "");
      setFeaturedImage(post.featuredImage);
      setIsDraft(post.status === "draft");
    } catch (err) {
      console.error("Edit details fetch error:", err);
      setErrorMessage("Could not load article draft details.");
    } finally {
      setFetchingDetails(false);
    }
  };

  const handlePublish = async (status: "published" | "draft") => {
    if (!title.trim() || !content.trim()) {
      setErrorMessage("Please complete the blog Title and Content body before publishing.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMsg("");

    const tags = tagsInput
      .split(",")
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const payload = {
      title: title.trim(),
      description: description.trim() || title.trim().substring(0, 120),
      content: content.trim(),
      featuredImage,
      category,
      tags,
      status
    };

    try {
      let response;
      if (editId) {
        // Edit mode
        response = await api.put(`/api/blogs/${editId}`, payload);
        setSuccessMsg(`Article "${response.data.title}" saved successfully!`);
      } else {
        // Create mode
        response = await api.post("/api/blogs", payload);
        setSuccessMsg(`Article "${response.data.title}" published successfully!`);
      }

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.response?.data?.message || "Failed to catalog blog parameters.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyAIContent = (text: string) => {
    // Inject directly into editor
    setContent(prev => `${prev}\n\n${text}`);
    setAiModalOpen(false);
  };

  if (fetchingDetails) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 space-y-6 animate-pulse text-left">
        <div className="h-8 w-1/3 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 text-left relative">
      
      {/* Upper links bar */}
      <div className="flex items-center justify-between mb-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard Overview
        </Link>
        
        {/* Toggle AI Modal Panel */}
        <button
          onClick={() => setAiModalOpen(!aiModalOpen)}
          className="px-4 py-2 rounded-xl text-xs font-bold text-violet-750 bg-violet-50 hover:bg-violet-100 border border-violet-150 flex items-center gap-1.5 transition cursor-pointer dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/40"
        >
          <Sparkles className="w-4 h-4" />
          🪄 Write with Gemini Copilot
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Column: Form Editor */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              {editId ? "Edit Your Column Draft" : "Write a New Story"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-light">
              Craft beautiful, detailed layouts, syntax macros, and tags. Check your AI widget.
            </p>
          </div>

          {/* Messages block */}
          {successMsg && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/30 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/30 text-xs text-red-650 dark:text-red-400">
              <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <div className="space-y-5">
            
            {/* Title field */}
            <div className="space-y-1.5">
              <label htmlFor="blog-title-input" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Story Title</label>
              <input
                id="blog-title-input"
                type="text"
                placeholder="e.g. Mastering React Server Actions in 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-5 py-3 rounded-xl border border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-900 font-extrabold text-lg placeholder-gray-400 text-gray-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Description field */}
            <div className="space-y-1.5">
              <label htmlFor="blog-desc-input" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Meta Description / Pitch</label>
              <input
                id="blog-desc-input"
                type="text"
                placeholder="An eye-catching, robust 1-sentence sales pitch summarizing your core conclusion..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm md:text-base placeholder-gray-400 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Content editor */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Article Body Content</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowPreview(false)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      !showPreview 
                        ? "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-white"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Edit Draft
                  </button>
                  <button
                    onClick={() => setShowPreview(true)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                      showPreview 
                        ? "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-white"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview Markdown
                  </button>
                </div>
              </div>

              {!showPreview ? (
                <div className="space-y-2">
                  <textarea
                    id="content-body"
                    rows={12}
                    placeholder="Write your story content here. Use '# Section' for Headers, '## Subsection' for smaller titles, and '```code```' blocks for snippet tags..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full p-5 rounded-2xl border border-gray-150 dark:border-gray-850 bg-white dark:bg-gray-900 font-sans text-base leading-relaxed placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-900 dark:text-gray-100"
                  />
                  <div className="flex items-center gap-3 text-[11px] text-gray-400 bg-gray-50 dark:bg-gray-950 p-2.5 rounded-lg border">
                    <span className="font-semibold text-violet-605">Markdown Tip:</span>
                    <span>Use single lines of `---` to split cards, blockquotes, code files!</span>
                  </div>
                </div>
              ) : (
                /* Native Preview panel */
                <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950 text-gray-800 dark:text-gray-200 text-base leading-relaxed max-h-[350px] overflow-y-auto space-y-4">
                  {content.trim() === "" ? (
                    <p className="text-gray-400 italic text-sm text-center py-6">Your formatted article preview will visualize here. Start typing content!</p>
                  ) : (
                    content.split("\n").map((b, i) => {
                      if (b.startsWith("###")) return <h4 key={i} className="text-lg font-bold mt-4 mb-2 text-violet-500">{b.replace("###", "")}</h4>;
                      if (b.startsWith("##")) return <h3 key={i} className="text-xl font-bold mt-6 mb-2 text-violet-600">{b.replace("##", "")}</h3>;
                      if (b.startsWith("#")) return <h2 key={i} className="text-2xl font-black mt-8 mb-2 border-b pb-1">{b.replace("#", "")}</h2>;
                      if (b.trim().startsWith("-")) return <li key={i} className="ml-4 list-disc text-sm">{b.replace("-", "").trim()}</li>;
                      if (b.trim() === "") return <div key={i} className="h-2"></div>;
                      return <p key={i} className="text-sm font-light leading-relaxed mb-3">{b}</p>;
                    })
                  )}
                </div>
              )}

            </div>

          </div>

        </div>

        {/* Right Column: Sidebar catalog fields */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Metadata Cards */}
          <div className="rounded-2xl border border-gray-150 dark:border-gray-850 p-6 bg-white dark:bg-gray-900 space-y-5 shadow-sm">
            
            <h3 className="text-sm font-bold border-b pb-3 uppercase tracking-wider text-gray-400">Section details</h3>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-155 bg-white dark:bg-gray-900 text-xs font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="Tech">Technology articles</option>
                <option value="Design">Design & UX</option>
                <option value="Writing">Writing Routine</option>
                <option value="Career">Career & Founders</option>
              </select>
            </div>

            {/* Tags comma split input */}
            <div className="space-y-1.5">
              <label htmlFor="blog-tags" className="text-xs font-bold text-gray-500 uppercase tracking-widest">Separated Tags</label>
              <input
                id="blog-tags"
                type="text"
                placeholder="React, CSS, Vite, Startup"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-155 bg-white dark:bg-gray-900 text-xs placeholder-gray-400 font-semibold focus:outline-none"
              />
              <span className="text-[10px] text-gray-400">Separate tagging names with commas.</span>
            </div>

            {/* Featured Image URL block */}
            <div className="space-y-2.5">
              <label htmlFor="feat-img-url" className="text-xs font-bold text-gray-505 uppercase tracking-widest block">Featured Cover Background</label>
              
              <div className="rounded-xl overflow-hidden aspect-[16/9] border bg-gray-50">
                <img
                  src={featuredImage}
                  alt="Feature cover preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <input
                id="feat-img-url"
                type="text"
                placeholder="Paste custom graphic background URL..."
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-900 text-gray-700 focus:outline-none"
              />

              {/* Gallery generator selection */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-gray-400 block uppercase">Curated Stock Covers:</span>
                <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                  {STOCK_COVERS.map((cov, index) => (
                    <button
                      key={index}
                      onClick={() => setFeaturedImage(cov.url)}
                      className={`h-10 rounded-lg overflow-hidden border transition relative block ${
                        featuredImage === cov.url 
                          ? "ring-2 ring-violet-500 ring-offset-1" 
                          : "opacity-75 hover:opacity-100"
                      }`}
                      title={cov.name}
                    >
                      <img
                        src={cov.url}
                        alt={cov.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Core publish CTA actions */}
            <div className="border-t pt-5 space-y-3">
              <button
                id="publish-btn"
                onClick={() => handlePublish("published")}
                disabled={loading}
                className="w-full py-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-650 hover:opacity-95 text-white shadow-md shadow-violet-500/10 flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer transition-opacity"
              >
                <Send className="w-4 h-4" />
                {editId ? "Publish edited story" : "Publish Column Now"}
              </button>

              <button
                id="draft-btn"
                onClick={() => handlePublish("draft")}
                disabled={loading}
                className="w-full py-2.5 rounded-full border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-305 hover:bg-gray-50 flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer bg-white"
              >
                <Save className="w-4 h-4 text-gray-400" />
                Save as Draft
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* AI Drawer Modal Render */}
      {aiModalOpen && (
        <AICopilotModal
          onClose={() => setAiModalOpen(false)}
          onApplyGeneratedText={handleApplyAIContent}
          currentTitle={title}
          currentContent={content}
          currentCategory={category}
        />
      )}

    </div>
  );
}
