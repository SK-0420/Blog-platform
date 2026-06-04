import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Heart, Calendar, Clock } from "lucide-react";
import { BlogPost } from "../types";

interface BlogCardProps {
  key?: string;
  post: BlogPost;
  onLikeToggle?: (e: React.MouseEvent, postId: string) => void;
  likedByUser?: boolean;
}

export default function BlogCard({ post, onLikeToggle, likedByUser = false }: BlogCardProps) {
  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "tech":
      case "technology":
        return "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border-blue-100 dark:border-blue-900/30";
      case "design":
      case "creative":
        return "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 border-purple-100 dark:border-purple-900/30";
      case "writing":
        return "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30";
      case "career":
      case "strategy":
        return "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
      default:
        return "bg-gray-50 text-gray-600 dark:bg-gray-950/40 dark:text-gray-400 border-gray-100 dark:border-gray-900/30";
    }
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  return (
    <div className="group rounded-2xl border border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden">
      
      {/* Thumbnail Banner */}
      <Link to={`/blog/${post.id}`} className="relative block overflow-hidden aspect-[16/10]">
        <img
          src={post.featuredImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Category Tag */}
        <span className={`absolute top-4 left-4 text-xs font-semibold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur-md ${getCategoryColor(post.category)}`}>
          {post.category}
        </span>
      </Link>

      {/* Meta Content */}
      <div className="p-6 flex flex-col flex-grow">
        
        {/* Date / Read time */}
        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(post.createdAt)}
          </span>
          <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {post.readingTime}
          </span>
        </div>

        {/* Title */}
        <Link to={`/blog/${post.id}`} className="block mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 line-clamp-2 leading-tight">
            {post.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 line-clamp-3">
          {post.description}
        </p>

        {/* Spacer to push metadata to the bottom */}
        <div className="mt-auto"></div>

        {/* Author information & feedback stats */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
          
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover shrink-0"
            />
            <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate pr-1">
              {post.authorName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            
            {/* Likes count */}
            <button
              onClick={(e) => onLikeToggle && onLikeToggle(e, post.id)}
              className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors ${
                likedByUser 
                  ? "text-red-500 bg-red-50 dark:bg-red-950/20" 
                  : "text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${likedByUser ? "fill-current" : ""}`} />
              <span className="font-medium">{post.likesCount}</span>
            </button>

            {/* Comments count */}
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
              <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
              <span className="font-medium">{post.commentsCount}</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
