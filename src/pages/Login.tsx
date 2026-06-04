import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, ArrowRight, BookOpen, AlertCircle, Quote } from "lucide-react";
import api from "../lib/api";
import { User } from "../types";

interface LoginProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await api.post("/api/auth/login", { email, password });
      onLoginSuccess(response.data.user, response.data.token);
      navigate("/");
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err.response?.data?.message || 
        "Invalid email or password. Feel free to try register a new account!"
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
          
          {/* Form Header */}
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
              Welcome back
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your credential files to log in to your creator portal.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Error Banner */}
            {errorMessage && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/30 text-xs text-red-600 dark:text-red-400">
                <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label 
                htmlFor="login-email"
                className="text-xs font-bold text-gray-400 uppercase tracking-widest"
              >
                Email Address
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
                />
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label 
                  htmlFor="login-password"
                  className="text-xs font-bold text-gray-400 uppercase tracking-widest"
                >
                  Password
                </label>
                <Link
                  to="#"
                  onClick={() => setErrorMessage("Password recovery is currently set to your default seed password 'santhosh@blogsphere.com' parameter: 'santhosh'")}
                  className="text-xs font-semibold text-violet-600 hover:text-violet-750 dark:text-violet-400"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition text-sm"
                />
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              </div>
            </div>

            <button
              id="submit-login-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-650 hover:opacity-95 text-white shadow-lg shadow-violet-500/10 flex items-center justify-center gap-2 text-sm font-semibold transform hover:-translate-y-0.25 duration-150 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>Logging in safely...</>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In to BlogSphere
                </>
              )}
            </button>

          </form>

          {/* Prompt Registration link */}
          <p className="text-center text-sm text-gray-500">
            Don't have an account yet?{" "}
            <Link
              to="/register"
              className="font-bold text-violet-600 hover:text-violet-750 dark:text-violet-400 cursor-pointer transition-colors"
            >
              Create free account
            </Link>
          </p>

          {/* Quick Sandbox Login assistance labels */}
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 text-xs text-gray-500 space-y-1">
            <span className="font-bold uppercase tracking-wider block text-gray-400 mb-1">Demo login parameters:</span>
            <p>Admin Email: <span className="font-semibold text-gray-700 dark:text-gray-200">santhosh@blogsphere.com</span></p>
            <p>User Email: <span className="font-semibold text-gray-700 dark:text-gray-200">jane@blogsphere.com</span></p>
            <p>Password: <span className="font-semibold text-gray-700 dark:text-gray-200">santhosh</span></p>
          </div>

        </div>
      </div>

      {/* Right Column: Graphic and visual testimonials */}
      <div className="hidden lg:col-span-7 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 relative flex flex-col justify-between p-16 overflow-hidden">
        
        {/* Subtle geometric particles */}
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-white/5 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-white/5 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

        {/* Top Logo branding */}
        <div className="flex items-center gap-2) relative z-10">
          <Link to="/" className="flex items-center gap-2 group text-white">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              BlogSphere
            </span>
          </Link>
        </div>

        {/* Middle testimonial showcase */}
        <div className="max-w-xl text-white relative z-10 space-y-6">
          <Quote className="w-10 h-10 text-violet-200 opacity-65" />
          <h2 className="text-3xl font-extrabold tracking-tight leading-snug">
            "We wanted a platform that treated tech writing with true design prestige, while integrating AI research. BlogSphere delivered on exactly that."
          </h2>
          <div>
            <p className="font-semibold text-white text-base">Sarah Jenkins</p>
            <p className="text-sm text-violet-200">Lead content engineer, Linear Inc</p>
          </div>
        </div>

        {/* Bottom micro metadata */}
        <div className="flex justify-between text-xs text-violet-250/50 font-medium relative z-10">
          <span>© 2026 BlogSphere platform.</span>
          <span>Terms & editorial guidelines</span>
        </div>

      </div>

    </div>
  );
}
