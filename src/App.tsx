/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { BookOpen, AlertCircle, Heart, ArrowUp, Github } from "lucide-react";
import api from "./lib/api";
import { User } from "./types";

// Page imports
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BlogDetails from "./pages/BlogDetails";
import Dashboard from "./pages/Dashboard";
import CreatePost from "./pages/CreatePost";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [initLoading, setInitLoading] = useState(true);

  useEffect(() => {
    // 1. Theme Initialization
    const cachedTheme = localStorage.getItem("blogsphere_theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = cachedTheme ? cachedTheme === "dark" : systemPrefersDark;
    setDarkMode(isDark);
    
    // 2. Auth Session Loader
    initAuthSession();
  }, []);

  // Monitor dark mode state
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("blogsphere_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("blogsphere_theme", "light");
    }
  }, [darkMode]);

  const initAuthSession = async () => {
    const token = localStorage.getItem("blogsphere_token");
    const cachedUser = localStorage.getItem("blogsphere_user");

    if (token) {
      try {
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
        }
        
        // Refresh session from api
        const response = await api.get("/api/auth/me");
        setUser(response.data);
        localStorage.setItem("blogsphere_user", JSON.stringify(response.data));

        // Sync local liked posts list based on current user blogs liked state
        const blogsRes = await api.get("/api/blogs");
        const likedIds = blogsRes.data
          .filter((p: any) => p.likes?.includes(response.data.id))
          .map((p: any) => p.id);
        
        setLikedPosts(likedIds);
      } catch (err) {
        console.error("Auth session expired or backend unreachable:", err);
        handleLocalLogout();
      }
    }
    setInitLoading(false);
  };

  const handleLocalLogin = (loggedUser: User, token: string) => {
    localStorage.setItem("blogsphere_token", token);
    localStorage.setItem("blogsphere_user", JSON.stringify(loggedUser));
    setUser(loggedUser);
    initAuthSession();
  };

  const handleLocalLogout = () => {
    localStorage.removeItem("blogsphere_token");
    localStorage.removeItem("blogsphere_user");
    setUser(null);
    setLikedPosts([]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    localStorage.setItem("blogsphere_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleLikeToggle = async (postId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const isCurrentlyLiked = likedPosts.includes(postId);
      
      // Update optimistic client state
      if (isCurrentlyLiked) {
        setLikedPosts(prev => prev.filter(id => id !== postId));
      } else {
        setLikedPosts(prev => [...prev, postId]);
      }

      const response = await api.post(`/api/blogs/${postId}/like`);
      const { liked } = response.data;
      
      // Rectify state if server state differs
      if (liked !== !isCurrentlyLiked) {
        if (liked) {
          setLikedPosts(prev => [...prev, postId]);
        } else {
          setLikedPosts(prev => prev.filter(id => id !== postId));
        }
      }
      return liked;
    } catch (err) {
      console.error("Error toggling like state on server:", err);
      return false;
    }
  };

  if (initLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-violet-650 to-indigo-650 bg-violet-600 flex items-center justify-center text-white animate-bounce shadow-xl">
          <BookOpen className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-gray-500 animate-pulse tracking-wide">Booting BlogSphere platform...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50/20 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200 transition-colors duration-250">
        
        {/* Responsive Navbar */}
        <Navbar 
          user={user} 
          onLogout={handleLocalLogout} 
          darkMode={darkMode} 
          setDarkMode={setDarkMode} 
        />

        {/* Core Views Routing Panel */}
        <div className="flex-grow">
          <Routes>
            <Route 
              path="/" 
              element={
                <Home 
                  user={user} 
                  onLikeToggle={handleLikeToggle} 
                  likedPosts={likedPosts} 
                />
              } 
            />
            <Route 
              path="/login" 
              element={
                user 
                  ? <Navigate to="/" replace /> 
                  : <Login onLoginSuccess={handleLocalLogin} />
              } 
            />
            <Route 
              path="/register" 
              element={
                user 
                  ? <Navigate to="/" replace /> 
                  : <Register onLoginSuccess={handleLocalLogin} />
              } 
            />
            <Route 
              path="/blog/:id" 
              element={
                <BlogDetails 
                  user={user} 
                  onLikeToggle={handleLikeToggle} 
                  likedPosts={likedPosts} 
                />
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                user 
                  ? <Dashboard user={user} onUpdateUser={handleUpdateUser} /> 
                  : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/create" 
              element={
                user 
                  ? <CreatePost user={user} /> 
                  : <Navigate to="/login" replace />
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        {/* Global Footer */}
        <footer className="bg-white dark:bg-gray-950 border-t border-gray-150 dark:border-gray-850 py-12 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Branding detail */}
            <div className="md:col-span-2 text-left space-y-4">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white">
                  <BookOpen className="w-4.5 h-4.5" />
                </div>
                <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  BlogSphere
                </span>
              </Link>
              <p className="text-xs text-gray-500 max-w-sm leading-relaxed font-light">
                A premium editorial space built for SaaS builders, designers, and creative technological thinkers. Equipped with Gemini outline draft helpers to scale publishing.
              </p>
              <span className="block text-[11px] text-gray-400 font-medium">© 22026 BlogSphere platform. All editorial assets Reserved.</span>
            </div>

            {/* Quick sections */}
            <div className="space-y-3.5 text-left text-xs">
              <span className="font-bold text-gray-400 uppercase tracking-widest block text-[10px]">Popular categories</span>
              <ul className="space-y-2 font-medium">
                <li><Link to="/?category=Tech" className="hover:text-violet-650 transition text-gray-550 hover:text-violet-600">Tech & Engineering</Link></li>
                <li><Link to="/?category=Design" className="hover:text-violet-650 transition text-gray-550 hover:text-violet-600">UX & Solo Figma</Link></li>
                <li><Link to="/?category=Writing" className="hover:text-violet-650 transition text-gray-550 hover:text-violet-600">Habit & Creative routine</Link></li>
                <li><Link to="/?category=Career" className="hover:text-violet-650 transition text-gray-550 hover:text-violet-600">Founders Strategy</Link></li>
              </ul>
            </div>

            {/* Features list */}
            <div className="space-y-3.5 text-left text-xs">
              <span className="font-bold text-gray-400 uppercase tracking-widest block text-[10px]">Technical Stack</span>
              <ul className="space-y-2 font-semibold">
                <li className="text-gray-500">React 19 SPA & Router v6</li>
                <li className="text-gray-500">Tailwind CSS v4 Native</li>
                <li className="text-gray-500">Express Node & local JSON DB</li>
                <li className="text-gray-505 text-violet-500 flex items-center gap-1.5"><Heart className="w-3 h-3 fill-current text-red-500" /> Crafted for AI Studio</li>
              </ul>
            </div>

          </div>
        </footer>

      </div>
    </BrowserRouter>
  );
}
