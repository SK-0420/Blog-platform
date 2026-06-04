export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "admin" | "user";
  bio?: string;
  createdAt?: string;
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
  likes: string[];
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

export interface DashboardStats {
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  recentPosts: BlogPost[];
  categoryDistribution: { name: string; count: number }[];
}
