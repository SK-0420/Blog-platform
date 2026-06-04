import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  BarChart3, 
  BookOpen, 
  FileText, 
  MessageSquare, 
  Heart, 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink,
  SlidersHorizontal,
  Mail,
  User as UserIcon,
  Check,
  Eye,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import { DashboardStats, User } from "../types";

interface DashboardProps {
  user: User | null;
  onUpdateUser: (updatedUser: User) => void;
}

export default function Dashboard({ user, onUpdateUser }: DashboardProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "posts" | "profile">("overview");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Profile settings inputs
  const [profName, setProfName] = useState("");
  const [profBio, setProfBio] = useState("");
  const [profAvatar, setProfAvatar] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    
    // Seed settings form
    setProfName(user.name || "");
    setProfBio(user.bio || "");
    setProfAvatar(user.avatar || "");

    fetchDashboardStats();
  }, [user]);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/stats");
      setStats(response.data);
    } catch (err) {
      console.error("Dashboard statistics loading fail:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostDelete = async (postId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this blog post? This operation is irreversible!")) return;

    try {
      await api.delete(`/api/blogs/${postId}`);
      // Reload stats and tables
      fetchDashboardStats();
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    setSaveSuccess(false);
    setErrorText("");

    try {
      const response = await api.put("/api/auth/profile", {
        name: profName,
        bio: profBio,
        avatar: profAvatar
      });
      // Propagate user changes up
      onUpdateUser(response.data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to sync profile settings. Ensure input validity.");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 space-y-6 animate-pulse text-left">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-28 bg-gray-205 dark:bg-gray-800 rounded-2xl"></div>
          <div className="h-28 bg-gray-205 dark:bg-gray-800 rounded-2xl"></div>
          <div className="h-28 bg-gray-205 dark:bg-gray-800 rounded-2xl"></div>
        </div>
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 text-left">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-violet-600" />
            Creator Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Welcome back, <span className="font-semibold text-gray-750 dark:text-gray-200">{user?.name}</span> ({user?.role === "admin" ? "Admin Mode" : "Writer Mode"})
          </p>
        </div>
        <Link
          to="/create"
          className="px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-650 hover:opacity-95 shadow-lg shadow-violet-500/10 cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Create New Post
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl border border-gray-150 dark:border-gray-850 p-4 bg-white dark:bg-gray-900 space-y-2">
          <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-3 mb-2">Controls</p>
          
          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeTab === "overview"
                ? "bg-violet-605 text-white bg-violet-600"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850/50"
            }`}
          >
            <BarChart3 className="w-4.5 h-4.5" />
            Overview Stats
          </button>

          <button
            onClick={() => setActiveTab("posts")}
            className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeTab === "posts"
                ? "bg-violet-605 text-white bg-violet-600"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850/50"
            }`}
          >
            <FileText className="w-4.5 h-4.5" />
            My Posts ({stats?.totalPosts || 0})
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeTab === "profile"
                ? "bg-violet-605 text-white bg-violet-600"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850/50"
            }`}
          >
            <Settings className="w-4.5 h-4.5" />
            Profile Settings
          </button>

          <div className="border-t border-gray-100 dark:border-gray-800 my-2 pt-2"></div>
          <Link
            to="/create"
            className="px-4 py-2 text-sm font-semibold flex items-center gap-2.5 text-gray-500 hover:text-violet-600"
          >
            <Plus className="w-4.5 h-4.5" />
            Write Draft
          </Link>

        </aside>

        {/* Dynamic Detail Panel */}
        <main className="lg:col-span-9 space-y-10">
          
          {/* Active: OVERVIEW */}
          {activeTab === "overview" && stats && (
            <div className="space-y-10">
              
              {/* Bento grid statistics counters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Total Columns</span>
                    <span className="block text-3xl font-extrabold">{stats.totalPosts}</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400 flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Received Likes</span>
                    <span className="block text-3xl font-extrabold">{stats.totalLikes}</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-450 flex items-center justify-center">
                    <Heart className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Discussion comments</span>
                    <span className="block text-3xl font-extrabold">{stats.totalComments}</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                </div>

              </div>

              {/* Recent Articles Listing */}
              <div className="rounded-2xl border border-gray-150 dark:border-gray-850 p-6 bg-white dark:bg-gray-900 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-4">
                  <h3 className="text-base font-bold">Recent activity columns (<span className="text-violet-600">{stats.recentPosts.length}</span>)</h3>
                  <button onClick={() => setActiveTab("posts")} className="text-xs font-bold text-violet-600 hover:underline">
                    View full list
                  </button>
                </div>

                {stats.recentPosts.length === 0 ? (
                  <div className="py-12 text-center text-gray-400 dark:text-gray-500 space-y-2">
                    <FileText className="w-12 h-12 mx-auto stroke-1" />
                    <p className="text-sm font-semibold">No stories created yet.</p>
                    <Link to="/create" className="text-xs text-violet-600 font-bold underline">Write your first post</Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 font-semibold uppercase tracking-wider">
                          <th className="pb-3 font-semibold">Post Title</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold">Created</th>
                          <th className="pb-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                        {stats.recentPosts.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                            <td className="py-4 font-bold text-gray-900 dark:text-white max-w-xs truncate pr-4">
                              {p.title}
                            </td>
                            <td className="py-4">
                              <span className="px-2 py-0.5 rounded bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400 font-semibold text-[10px]">
                                {p.category}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                                p.status === "published"
                                  ? "bg-green-50 text-green-605 dark:bg-green-950/10 dark:text-green-500"
                                  : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="py-4 text-gray-400 font-medium">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 text-right space-x-2">
                              <Link 
                                to={`/blog/${p.id}`}
                                className="inline-flex p-1.5 rounded-lg border border-gray-150 dark:border-gray-800 text-gray-505 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800"
                                title="View Article"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </Link>
                              <Link 
                                to={`/create?edit=${p.id}`}
                                className="inline-flex p-1.5 rounded-lg border border-gray-150 dark:border-gray-800 text-violet-600 hover:bg-violet-50"
                                title="Edit Article"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* Active: POSTS listing list with deletion */}
          {activeTab === "posts" && stats && (
            <div className="rounded-2xl border border-gray-150 dark:border-gray-850 p-6 bg-white dark:bg-gray-900 shadow-sm space-y-4">
              <h3 className="text-base font-bold border-b border-gray-100 dark:border-gray-850 pb-4">
                Manage all posts ({stats.totalPosts})
              </h3>

              {stats.recentPosts.length === 0 ? (
                <div className="py-12 text-center text-gray-400 dark:text-gray-500 space-y-2">
                  <FileText className="w-12 h-12 mx-auto stroke-1" />
                  <p className="text-sm font-semibold">No stories created yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 font-semibold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Visual</th>
                        <th className="pb-3 font-semibold">Title</th>
                        <th className="pb-3 font-semibold">Category</th>
                        <th className="pb-3 font-semibold">Metrics</th>
                        <th className="pb-3 font-semibold text-right">Settings</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                      {stats.recentPosts.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                          <td className="py-4 pr-3 shrink-0">
                            <img
                              src={p.featuredImage}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-12 h-8 rounded-md object-cover border"
                            />
                          </td>
                          <td className="py-4 font-bold text-gray-900 dark:text-white max-w-xs truncate pr-4">
                            <Link to={`/blog/${p.id}`} className="hover:text-violet-600">{p.title}</Link>
                            <span className="block font-medium text-gray-400 text-[10px] mt-0.5">Written on {new Date(p.createdAt).toLocaleDateString()}</span>
                          </td>
                          <td className="py-4">
                            <span className="px-2.5 py-0.5 rounded-full border border-violet-100 dark:border-violet-900/35 bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400 font-bold text-[10px]">
                              {p.category}
                            </span>
                          </td>
                          <td className="py-4">
                            <div className="flex gap-3 text-gray-400 text-[10px] font-bold">
                              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" /> {p.likesCount}</span>
                              <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-blue-400" /> {p.commentsCount}</span>
                            </div>
                          </td>
                          <td className="py-4 text-right space-x-1.5">
                            <Link 
                              to={`/create?edit=${p.id}`}
                              className="inline-flex p-2 rounded-lg border border-gray-150 dark:border-gray-800 text-violet-600 hover:bg-violet-50"
                              title="Edit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Link>
                            <button 
                              onClick={() => handlePostDelete(p.id)}
                              className="inline-flex p-2 rounded-lg border border-gray-150 dark:border-gray-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

          {/* Active: PROFILE settings form */}
          {activeTab === "profile" && (
            <div className="rounded-2xl border border-gray-150 dark:border-gray-850 p-6 bg-white dark:bg-gray-900 shadow-sm">
              <h3 className="text-base font-bold border-b border-gray-100 dark:border-gray-850 pb-4 mb-6">
                Profile and credentials settings
              </h3>

              <form onSubmit={handleSaveProfile} className="space-y-5 text-sm">
                
                {saveSuccess && (
                  <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/30 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Your writer settings have been synced successfully!</span>
                  </div>
                )}

                {errorText && (
                  <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/30 text-xs text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span>{errorText}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Public Name</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                      <UserIcon className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">Public Avatar Image URL</label>
                    <input
                      type="text"
                      required
                      value={profAvatar}
                      onChange={(e) => setProfAvatar(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bio details / Headline description</label>
                  <textarea
                    rows={3}
                    value={profBio}
                    onChange={(e) => setProfBio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-6 py-2.5 rounded-full text-xs font-bold bg-violet-605 text-white bg-violet-600 hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {saveLoading ? "Syncing settings..." : "Sync Credentials"}
                </button>

              </form>
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
