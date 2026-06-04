import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Send, 
  Trash2, 
  Copy, 
  Check, 
  Sparkles,
  User as UserIcon,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import { BlogPost, Comment, User } from "../types";

interface BlogDetailsProps {
  user: User | null;
  onLikeToggle: (postId: string) => Promise<boolean>;
  likedPosts: string[];
}

export default function BlogDetails({ user, onLikeToggle, likedPosts }: BlogDetailsProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  
  // Likes local state optimization
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchBlogDetails();
  }, [id]);

  useEffect(() => {
    if (post) {
      setIsLiked(likedPosts.includes(post.id));
      setLikesCount(post.likesCount);
    }
  }, [post, likedPosts]);

  const fetchBlogDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/blogs/${id}`);
      setPost(response.data.post);
      setComments(response.data.comments);
    } catch (err) {
      console.error("Error fetching blog details:", err);
      setErrorMessage("The blog post you are looking for has been moved or deleted.");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!post) return;

    try {
      // Optimistic state updates
      const updatedLikeState = !isLiked;
      setIsLiked(updatedLikeState);
      setLikesCount(prev => updatedLikeState ? prev + 1 : prev - 1);

      const hasLiked = await onLikeToggle(post.id);
      
      // Sync strictly from server result
      if (hasLiked !== updatedLikeState) {
        setIsLiked(hasLiked);
        setLikesCount(post.likesCount + (hasLiked ? 1 : 0));
      }
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!commentText.trim() || !post) return;

    setSubmittingComment(true);
    try {
      const response = await api.post(`/api/blogs/${post.id}/comments`, {
        content: commentText.trim()
      });
      // Append comment and reset
      setComments(prev => [response.data, ...prev]);
      setCommentText("");
      
      if (post) {
        setPost(curr => curr ? { ...curr, commentsCount: curr.commentsCount + 1 } : null);
      }
    } catch (err) {
      console.error("Error posting comment:", err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    if (!user || !post) return;
    
    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    try {
      await api.delete(`/api/blogs/${post.id}/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
      setPost(curr => curr ? { ...curr, commentsCount: Math.max(0, curr.commentsCount - 1) } : null);
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  const handleShareClick = () => {
    const siteUrl = window.location.href;
    navigator.clipboard.writeText(siteUrl);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2500);
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  // Convert raw text nodes into structured markdown-like paragraphs and headings
  const renderFormattedContent = (content: string) => {
    if (!content) return null;
    
    // Quick custom parser mapping sections or code samples
    const blocks = content.split("\n");
    let isCodeBlock = false;
    let codeContent: string[] = [];

    return blocks.map((block, index) => {
      // Is code block toggler
      if (block.trim().startsWith("```")) {
        if (isCodeBlock) {
          isCodeBlock = false;
          const code = codeContent.join("\n");
          codeContent = [];
          return (
            <pre key={index} className="p-4 rounded-xl bg-gray-900 text-gray-100 overflow-x-auto text-sm font-mono my-6 border border-gray-800">
              <code>{code}</code>
            </pre>
          );
        } else {
          isCodeBlock = true;
          return null;
        }
      }

      if (isCodeBlock) {
        codeContent.push(block);
        return null;
      }

      // Headers mapping
      if (block.startsWith("###")) {
        return (
          <h4 key={index} className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 tracking-tight leading-snug">
            {block.replace("###", "").trim()}
          </h4>
        );
      }
      if (block.startsWith("##")) {
        return (
          <h3 key={index} className="text-2xl font-extrabold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight leading-snug">
            {block.replace("##", "").trim()}
          </h3>
        );
      }
      if (block.startsWith("#")) {
        return (
          <h2 key={index} className="text-3xl font-extrabold text-gray-900 dark:text-white mt-12 mb-4 tracking-tight leading-snug">
            {block.replace("#", "").trim()}
          </h2>
        );
      }

      // Bullet points
      if (block.trim().startsWith("-") || block.trim().startsWith("*")) {
        return (
          <li key={index} className="ml-6 list-disc text-gray-655 dark:text-gray-300 text-base leading-relaxed my-1.5 font-sans">
            {block.trim().slice(1).trim()}
          </li>
        );
      }

      // Regular text block
      if (block.trim() === "") {
        return <div key={index} className="h-4"></div>;
      }

      return (
        <p key={index} className="text-gray-700 dark:text-gray-300 text-base sm:text-lg leading-relaxed mb-5 font-sans font-light">
          {block}
        </p>
      );
    });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 space-y-8 animate-pulse text-left">
        <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="space-y-4">
          <div className="h-10 w-4/5 bg-gray-205 dark:bg-gray-800 rounded"></div>
          <div className="h-6 w-1/2 bg-gray-250 dark:bg-gray-800 rounded"></div>
        </div>
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800"></div>
          <div className="space-y-1 my-auto">
            <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
            <div className="h-3 w-20 bg-gray-200 dark:bg-gray-800 rounded"></div>
          </div>
        </div>
        <div className="w-full aspect-video bg-gray-150 dark:bg-gray-850 rounded-2xl"></div>
        <div className="space-y-3 pt-6">
          <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded"></div>
          <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded"></div>
          <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-800 rounded"></div>
        </div>
      </div>
    );
  }

  if (errorMessage || !post) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold">Post not found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{errorMessage || "This blog contains incorrect formatting."}</p>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:opacity-90">
          <ArrowLeft className="w-4 h-4" />
          Back to feed
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 text-left">
      
      {/* Back navigation */}
      <div className="mb-8">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-850 dark:text-gray-400 dark:hover:text-gray-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to feed Discover
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        
        {/* Left Column: Post Core read panel */}
        <article className="lg:col-span-8 space-y-8">
          
          <div className="space-y-4">
            
            {/* Category badge */}
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-600 dark:bg-violet-950/25 dark:text-violet-400 border border-violet-100 dark:border-violet-900/30 uppercase tracking-widest">
              {post.category}
            </span>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-950 dark:text-white tracking-tight leading-tight">
              {post.title}
            </h1>

            {/* Sub-headline */}
            <p className="text-lg sm:text-xl text-gray-505 dark:text-gray-400 font-light leading-relaxed italic">
              {post.description}
            </p>

            {/* Author box metadata */}
            <div className="flex items-center justify-between py-6 border-y border-gray-150 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/10 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 dark:text-white text-base leading-snug">
                      {post.authorName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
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
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2">
                <button
                  id="details-like-btn"
                  onClick={handleLike}
                  className={`p-2.5 rounded-full border transition flex items-center justify-center gap-1.5 text-xs font-semibold ${
                    isLiked
                      ? "bg-red-50 text-red-650 border-red-200 dark:bg-red-950/20 dark:border-red-900/40"
                      : "bg-white text-gray-600 border-gray-200 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300 hover:bg-gray-50"
                  }`}
                  title={isLiked ? "Unlike post" : "Like post"}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
                  <span>{likesCount} Likes</span>
                </button>

                <button
                  onClick={handleShareClick}
                  className={`p-2.5 rounded-full border bg-white dark:bg-gray-900 text-gray-600 border-gray-200 dark:border-gray-800 dark:text-gray-300 hover:bg-gray-50 flex items-center gap-1.5 text-xs min-w-10 justify-center font-semibold cursor-pointer ${
                    shareSuccess ? "text-emerald-600 border-emerald-250 bg-emerald-50" : ""
                  }`}
                >
                  {shareSuccess ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  <span>{shareSuccess ? "Copied" : "Share"}</span>
                </button>
              </div>

            </div>

          </div>

          {/* Featured Hero banner image */}
          <div className="rounded-2xl overflow-hidden aspect-[21/9] border border-gray-150 dark:border-gray-800 relative shadow-md">
            <img
              src={post.featuredImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Core Content Body */}
          <div className="prose prose-lg dark:prose-invert max-w-none pt-4">
            {renderFormattedContent(post.content)}
          </div>

          {/* Tags cloud */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap pt-6 border-t border-gray-150 dark:border-gray-800">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest pr-1">Tags</span>
              {post.tags.map((tag, index) => (
                <Link
                  key={index}
                  to={`/?tag=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-850 hover:bg-violet-50 hover:text-violet-600 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-400 dark:hover:text-violet-400 transition"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

        </article>

        {/* Right Column: Sticky Comments thread list */}
        <section className="lg:col-span-4 lg:sticky lg:top-24 max-h-[calc(100vh-8rem)] flex flex-col space-y-6">
          
          <div className="rounded-2xl border border-gray-150 dark:border-gray-800 p-6 bg-white dark:bg-gray-900 shadow-sm flex flex-col max-h-[600px]">
            
            <div className="flex items-center justify-between pb-4 border-b border-gray-150 dark:border-gray-800 mb-4">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-violet-600" />
                Discussion Thread ({post.commentsCount})
              </h3>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleCommentSubmit} className="mb-6 space-y-2 shrink-0">
              {user ? (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    placeholder="Enter writeup comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !commentText.trim()}
                    className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:opacity-90 transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Publish Comment
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/15 border border-violet-100 dark:border-violet-900/30 text-center space-y-2 text-xs">
                  <p className="text-violet-750 dark:text-violet-400 font-medium">Please sign in to join the discussion thread.</p>
                  <Link
                    to="/login"
                    className="inline-block px-4 py-1.5 bg-violet-600 hover:bg-violet-755 text-white font-bold rounded-lg"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </form>

            {/* Comment list roll */}
            <div className="flex-grow overflow-y-auto space-y-4 pr-1">
              {comments.length === 0 ? (
                <div className="py-8 text-center space-y-1 text-gray-400 dark:text-gray-500">
                  <MessageSquare className="w-8 h-8 mx-auto stroke-1" />
                  <p className="text-xs font-semibold">No comments yet</p>
                  <p className="text-[10px]">Be the first to share your opinion!</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div 
                    key={comment.id}
                    className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-900 text-xs space-y-2 group/comment"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={comment.authorAvatar}
                          alt={comment.authorName}
                          referrerPolicy="no-referrer"
                          className="w-6.5 h-6.5 rounded-full object-cover ring-1 ring-gray-200"
                        />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white truncate max-w-36">{comment.authorName}</p>
                          <p className="text-[9px] text-gray-400">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Delete comment */}
                      {user && (user.id === comment.authorId || user.role === "admin" || user.id === post.authorId) && (
                        <button
                          onClick={() => handleCommentDelete(comment.id)}
                          className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                          title="Delete Comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed break-words font-sans">
                      {comment.content}
                    </p>
                  </div>
                ))
              )}
            </div>

          </div>

        </section>

      </div>

    </div>
  );
}
