import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Ensure data folder and file exists
function initDb() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    const defaultData = {
      users: [],
      posts: [],
      comments: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), "utf8");
  }
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  role: "admin" | "user";
  bio: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  description: string;
  content: string;
  featuredImage: string;
  category: string;
  tags: string[];
  authorId: string;
  authorName: string;
  authorAvatar: string;
  likes: string[]; // array of userIds
  likesCount: number;
  commentsCount: number;
  status: "published" | "draft";
  readingTime: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Database {
  users: User[];
  posts: BlogPost[];
  comments: Comment[];
}

export function readDb(): Database {
  try {
    initDb();
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading DB:", error);
    return { users: [], posts: [], comments: [] };
  }
}

export function writeDb(data: Database): void {
  try {
    initDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing DB:", error);
  }
}
