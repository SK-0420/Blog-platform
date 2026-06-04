import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { readDb, writeDb, User, BlogPost, Comment } from "./server/db.js";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "blogsphere-secret-key-12345-abcde";

// Parse JSON bodies
app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Ensure JWT Signing Helpers
function base64url(buf: Buffer): string {
  return buf.toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function signJwt(payload: any): string {
  const header = { alg: "HS256", typ: "JWT" };
  const h = base64url(Buffer.from(JSON.stringify(header)));
  const p = base64url(Buffer.from(JSON.stringify(payload)));
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${h}.${p}`)
    .digest();
  const s = base64url(signature);
  return `${h}.${p}.${s}`;
}

function verifyJwt(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [h, p, s] = parts;
    const originalSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${h}.${p}`)
      .digest();
    const expectedSignatureBase64Url = base64url(originalSignature);
    if (s !== expectedSignatureBase64Url) {
      return null;
    }
    const payloadJson = Buffer.from(p, "base64").toString("utf8");
    const payload = JSON.parse(payloadJson);
    return payload;
  } catch (err) {
    return null;
  }
}

// Authentication Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token is missing" });
  }

  const decoded = verifyJwt(token);
  if (!decoded) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }

  req.user = decoded;
  next();
}

// Hash password with simple scrypt sync or simple hashing (sha256 + salt is very scalable and stable)
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "salt123").digest("hex");
}

/* ==========================================
   AUTHENTICATION ENDPOINTS
   ========================================== */

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role, bio, avatar } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const db = readDb();
  const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (existingUser) {
    return res.status(400).json({ message: "Email is already registered" });
  }

  const newUser: User = {
    id: "u-" + Math.random().toString(36).substr(2, 9),
    name,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    avatar: avatar || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 5000000)}?auto=format&fit=crop&q=80&w=150`,
    role: role || "user",
    bio: bio || "New writer on BlogSphere.",
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  const tokenPayload = { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name };
  const token = signJwt(tokenPayload);

  const { passwordHash, ...userResponse } = newUser;
  res.status(201).json({
    user: userResponse,
    token
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const db = readDb();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const tokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
  const token = signJwt(tokenPayload);

  const { passwordHash, ...userResponse } = user;
  res.json({
    user: userResponse,
    token
  });
});

app.get("/api/auth/me", authenticateToken, (req: any, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { passwordHash, ...userResponse } = user;
  res.json(userResponse);
});

app.put("/api/auth/profile", authenticateToken, (req: any, res) => {
  const { name, bio, avatar } = req.body;
  const db = readDb();
  const userIdx = db.users.findIndex(u => u.id === req.user.id);

  if (userIdx === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  const user = db.users[userIdx];
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (avatar) user.avatar = avatar;

  db.users[userIdx] = user;
  
  // Sync author profile details in their blogs
  db.posts.forEach(p => {
    if (p.authorId === user.id) {
      if (name) p.authorName = name;
      if (avatar) p.authorAvatar = avatar;
    }
  });

  writeDb(db);

  const { passwordHash, ...userResponse } = user;
  res.json(userResponse);
});


/* ==========================================
   BLOGS ENDPOINTS (CRUD)
   ========================================== */

// Get all blogs (matching search, category, tag, status, author)
app.get("/api/blogs", (req: any, res) => {
  const { search, category, tag, authorId, status } = req.query;
  const db = readDb();
  
  let result = [...db.posts];

  // Filter out drafts unless specific query
  if (status) {
    result = result.filter(p => p.status === status);
  } else {
    // default: published
    result = result.filter(p => p.status === "published");
  }

  // Filter by category
  if (category && category !== "All") {
    result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  // Filter by tag
  if (tag) {
    result = result.filter(p => p.tags.some(t => t.toLowerCase() === tag.toLowerCase()));
  }

  // Filter by author
  if (authorId) {
    result = result.filter(p => p.authorId === authorId);
  }

  // Filter by search keyword
  if (search) {
    const kw = search.toLowerCase();
    result = result.filter(p => 
      p.title.toLowerCase().includes(kw) ||
      p.description.toLowerCase().includes(kw) ||
      p.content.toLowerCase().includes(kw) ||
      p.tags.some(t => t.toLowerCase().includes(kw))
    );
  }

  // Sort descending by date
  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(result);
});

// Categories with counts
app.get("/api/categories", (req, res) => {
  const db = readDb();
  const counts: Record<string, number> = {};
  
  db.posts.forEach(p => {
    if (p.status === "published") {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
  });

  res.json(counts);
});

// Get single blog post, with comments resolved
app.get("/api/blogs/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  
  const post = db.posts.find(p => p.id === id);
  if (!post) {
    return res.status(404).json({ message: "Blog post not found" });
  }

  const comments = db.comments.filter(c => c.postId === id);
  
  res.json({
    post,
    comments: comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  });
});

// Create new post
app.post("/api/blogs", authenticateToken, (req: any, res) => {
  const { title, description, content, featuredImage, category, tags, status } = req.body;

  if (!title || !content || !category) {
    return res.status(400).json({ message: "Title, content, and category are required" });
  }

  const db = readDb();
  const writer = db.users.find(u => u.id === req.user.id);

  if (!writer) {
    return res.status(404).json({ message: "Author account not found in database" });
  }

  // Calculate reading time roughly: ~200 words per minute
  const wordCount = content.split(/\s+/).length;
  const minutes = Math.max(1, Math.round(wordCount / 200));
  const readingTime = `${minutes} min read`;

  const newPost: BlogPost = {
    id: "p-" + Math.random().toString(36).substr(2, 9),
    title,
    description: description || title,
    content,
    featuredImage: featuredImage || `https://images.unsplash.com/photo-${1510000000000 + Math.floor(Math.random() * 5000000)}?auto=format&fit=crop&q=80&w=800`,
    category,
    tags: tags || [],
    authorId: writer.id,
    authorName: writer.name,
    authorAvatar: writer.avatar,
    likes: [],
    likesCount: 0,
    commentsCount: 0,
    status: status || "published",
    readingTime,
    createdAt: new Date().toISOString()
  };

  db.posts.push(newPost);
  writeDb(db);

  res.status(201).json(newPost);
});

// Update post
app.put("/api/blogs/:id", authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const { title, description, content, featuredImage, category, tags, status } = req.body;

  const db = readDb();
  const postIdx = db.posts.findIndex(p => p.id === id);

  if (postIdx === -1) {
    return res.status(404).json({ message: "Blog post not found" });
  }

  const post = db.posts[postIdx];

  // Shield check: only author or admin can modify post
  if (post.authorId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Unauthorized. Only authors or admins can edit posts." });
  }

  if (title) post.title = title;
  if (description !== undefined) post.description = description;
  if (content) {
    post.content = content;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.max(1, Math.round(wordCount / 200));
    post.readingTime = `${minutes} min read`;
  }
  if (featuredImage) post.featuredImage = featuredImage;
  if (category) post.category = category;
  if (tags) post.tags = tags;
  if (status) post.status = status;

  db.posts[postIdx] = post;
  writeDb(db);

  res.json(post);
});

// Delete post
app.delete("/api/blogs/:id", authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const db = readDb();
  
  const postIdx = db.posts.findIndex(p => p.id === id);
  if (postIdx === -1) {
    return res.status(404).json({ message: "Blog post not found" });
  }

  const post = db.posts[postIdx];
  if (post.authorId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Unauthorized. Only authors or admins can delete posts." });
  }

  // Remove the post
  db.posts.splice(postIdx, 1);
  
  // Clean comments for this post
  db.comments = db.comments.filter(c => c.postId !== id);

  writeDb(db);
  res.json({ message: "Post deleted successfully" });
});


/* ==========================================
   LIKES & COMMENTS
   ========================================== */

// Like / unlike post toggler
app.post("/api/blogs/:id/like", authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const db = readDb();
  
  const postIdx = db.posts.findIndex(p => p.id === id);
  if (postIdx === -1) {
    return res.status(404).json({ message: "Blog post not found" });
  }

  const post = db.posts[postIdx];
  const userIdx = post.likes.indexOf(req.user.id);
  
  if (userIdx === -1) {
    // Like
    post.likes.push(req.user.id);
  } else {
    // Unlike
    post.likes.splice(userIdx, 1);
  }

  post.likesCount = post.likes.length;
  db.posts[postIdx] = post;
  writeDb(db);

  res.json({
    likesCount: post.likesCount,
    liked: userIdx === -1
  });
});

// Post comment
app.post("/api/blogs/:id/comments", authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ message: "Comment body is required" });
  }

  const db = readDb();
  const postIdx = db.posts.findIndex(p => p.id === id);
  if (postIdx === -1) {
    return res.status(404).json({ message: "Blog post not found" });
  }

  const writer = db.users.find(u => u.id === req.user.id);
  if (!writer) {
    return res.status(404).json({ message: "User not found" });
  }

  const newComment: Comment = {
    id: "c-" + Math.random().toString(36).substr(2, 9),
    postId: id,
    authorId: writer.id,
    authorName: writer.name,
    authorAvatar: writer.avatar,
    content,
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  
  // Update comments count on post
  db.posts[postIdx].commentsCount = db.comments.filter(c => c.postId === id).length;
  
  writeDb(db);
  res.status(201).json(newComment);
});

// Delete comment
app.delete("/api/blogs/:id/comments/:commentId", authenticateToken, (req: any, res) => {
  const { id, commentId } = req.params;
  const db = readDb();
  
  const commentIdx = db.comments.findIndex(c => c.id === commentId && c.postId === id);
  if (commentIdx === -1) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const comment = db.comments[commentIdx];
  const postIdx = db.posts.findIndex(p => p.id === id);

  if (postIdx === -1) {
    return res.status(404).json({ message: "Associated post not found" });
  }

  const post = db.posts[postIdx];

  // Shield check: only comment author, blog author, or admin can remove comment
  if (comment.authorId !== req.user.id && post.authorId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Unauthorized. You cannot delete this comment." });
  }

  db.comments.splice(commentIdx, 1);
  post.commentsCount = db.comments.filter(c => c.postId === id).length;
  db.posts[postIdx] = post;

  writeDb(db);
  res.json({ message: "Comment deleted successfully", commentsCount: post.commentsCount });
});


/* ==========================================
   ANALYTICS & STATISTICS
   ========================================== */

app.get("/api/stats", authenticateToken, (req: any, res) => {
  const db = readDb();
  const userId = req.user.id;
  const isAdmin = req.user.role === "admin";

  // Filter posts based on ownership
  const myPosts = db.posts.filter(p => isAdmin ? true : p.authorId === userId);
  
  // Counts
  const totalPosts = myPosts.length;
  let totalLikes = 0;
  let totalComments = 0;

  myPosts.forEach(p => {
    totalLikes += p.likesCount || 0;
    // Comments for my posts
    const postComments = db.comments.filter(c => c.postId === p.id);
    totalComments += postComments.length;
  });

  // Recent articles
  const recentPosts = [...myPosts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Category distribution
  const categoryData: Record<string, number> = {};
  myPosts.forEach(p => {
    categoryData[p.category] = (categoryData[p.category] || 0) + 1;
  });

  const categoryDistribution = Object.entries(categoryData).map(([name, count]) => ({
    name,
    count
  }));

  res.json({
    totalPosts,
    totalLikes,
    totalComments,
    recentPosts,
    categoryDistribution
  });
});


/* ==========================================
   AI COPILOT (GEMINI INTEGRATION)
   ========================================== */

app.post("/api/ai/generate", authenticateToken, async (req: any, res) => {
  if (!ai) {
    return res.status(503).json({ 
      message: "AI service is currently not configured. Please add GEMINI_API_KEY to your Secrets." 
    });
  }

  const { promptType, title, description, content, category } = req.body;

  if (!promptType) {
    return res.status(400).json({ message: "promptType is required ('ideas', 'outline', 'improve', 'summarize')" });
  }

  try {
    let customPrompt = "";
    
    if (promptType === "ideas") {
      customPrompt = `You are a world-class professional blogging assistant. Generate 5 unique, highly engaging and click-worthy title ideas with short 1-sentence descriptions for a blog in the category: "${category || "Technology"}". Subject/Keywords supplied: "${title || "General topics"}". Format nicely as a structured list.`;
    } else if (promptType === "outline") {
      customPrompt = `You are an expert content strategist. Create a comprehensive, beautiful article outline for a blog post titled "${title}". Category: ${category || "General"}. Add key talking points, subheadings, and suggestions for where to add examples.`;
    } else if (promptType === "improve") {
      customPrompt = `You are an elite proofreader and editorial consultant. Analyze and improve the following blog draft. Maintain the author's authentic voice, but polish the structure, fix flow, correct typos, and suggest 2-3 specific expansion content snippets to make it incredibly premium. Here is the draft: \n\n${content}`;
    } else if (promptType === "summarize") {
      customPrompt = `Read this article and write a captivating, professional 2-sentence summary/meta-description that would entice readers from social media to click the link. Here is the content:\n\n${content}`;
    } else {
      customPrompt = `Provide useful writing feedback for this title: "${title}". Content:\n\n${content}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: customPrompt,
      config: {
        systemInstruction: "You are BlogSphere Copilot, a clever, polite, and elite AI ghostwriter and publishing strategist. Speak in an elegant, inspiring voice."
      }
    });

    const resultText = response.text || "No response generated from AI.";
    res.json({ text: resultText });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ 
      message: "Failed to generate AI content. Ensure your GEMINI_API_KEY is correct.",
      details: err.message
    });
  }
});


/* ==========================================
   VITE DEV SERVER OR STATIC SERVING IN PROD
   ========================================== */

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dev Mode uses the Vite dev server as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
  } else {
    // Production Mode serves static compiled resources from the dist/ folder
    const distPath = path.join(process.cwd(), "dist");
    
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BlogSphere server booting on http://localhost:${PORT}`);
  });
}

startServer();
