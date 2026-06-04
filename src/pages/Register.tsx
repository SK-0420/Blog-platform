import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User as UserIcon, BookOpen, AlertCircle, Quote, Sparkles, Sliders } from "lucide-react";
import api from "../lib/api";
import { User } from "../types";

interface RegisterProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export default function Register({ onLoginSuccess }: RegisterProps) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrorMessage("Please complete all requested inputs.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await api.post("/api/auth/register", { 
        name, 
        email, 
        password,
        role,
        bio: bio || "Passionate blogger on BlogSphere."
      });
      onLoginSuccess(response.data.user, response.data.token);
      navigate("/");
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err.response?.data?.message || 
        "Failed to register. Choose a different email address or parameters!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex grid lg:grid-cols-12 bg-white dark:bg-gray-900 transition-colors duration-250">
      
      {/* Left Column: Form */}
      <div className="lg:col-span-5 flex items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="w-full max-w-md space-y-8">
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 lg:hidden mb-4">
              <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                BlogSphere
              </span>
            </div>
            
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              Start Writing Today
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Create an account in less than a minute and share your voice around the globe.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {errorMessage && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/30 text-xs text-red-600 dark:text-red-400">
                <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
              <div className="relative">
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
                />
                <UserIcon className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
              <div className="relative">
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="john@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
                />
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
              <div className="relative">
                <input
                  id="reg-password"
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
                />
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-bio" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Short Biography</label>
              <input
                id="reg-bio"
                type="text"
                placeholder="Software dev interested in React & decentralized tech..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Platform Role</label>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className={`p-2.5 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                  role === "user" 
                    ? "border-violet-600 bg-violet-50/40 dark:bg-violet-950/20" 
                    : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850"
                }`}>
                  <input
                    type="radio"
                    name="platform-role"
                    checked={role === "user"}
                    onChange={() => setRole("user")}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Standard Author</span>
                  <span className="text-[10px] text-gray-400">Publish blogs & leave likes/comments.</span>
                </label>

                <label className={`p-2.5 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                  role === "admin" 
                    ? "border-violet-600 bg-violet-50/40 dark:bg-violet-950/20" 
                    : "border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-850"
                }`}>
                  <input
                    type="radio"
                    name="platform-role"
                    checked={role === "admin"}
                    onChange={() => setRole("admin")}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Admin Editor</span>
                  <span className="text-[10px] text-gray-400">Edit, remove user blogs & inspect analytics.</span>
                </label>
              </div>
            </div>

            <button
              id="submit-register-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-650 hover:opacity-95 text-white shadow-lg shadow-violet-500/10 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>Signing up database credentials...</>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Create BlogSphere Account
                </>
              )}
            </button>

          </form>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-violet-600 hover:text-violet-750 dark:text-violet-400 cursor-pointer transition-colors"
            >
              Sign In here
            </Link>
          </p>

        </div>
      </div>

      {/* Right Column: Graphic testimonial showcase */}
      <div className="hidden lg:col-span-7 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 relative flex flex-col justify-between p-16 overflow-hidden animate-fade-in">
        
        {/* Subtle geometric circles */}
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-white/5 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-white/5 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

        <div className="flex items-center gap-2 relative z-10">
          <Link to="/" className="flex items-center gap-2 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              BlogSphere
            </span>
          </Link>
        </div>

        <div className="max-w-xl text-white relative z-10 space-y-6">
          <Quote className="w-10 h-10 text-violet-200 opacity-65" />
          <h2 className="text-3xl font-extrabold tracking-tight leading-snug">
            "We were amazed by how fast we could assemble, category block, and publish our tech reports. The integrated inline outlines are super fun."
          </h2>
          <div>
            <p className="font-semibold text-white text-base">Marcus Aurel</p>
            <p className="text-sm text-violet-200">Director of Creative writing, Epictetus Labs</p>
          </div>
        </div>

        <div className="flex justify-between text-xs text-violet-250/50 font-medium relative z-10">
          <span>© 2026 BlogSphere platform.</span>
          <span>Terms & editorial guidelines</span>
        </div>

      </div>

    </div>
  );
}
