export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio?: string;
  joined?: string;
  followers?: number;
  following?: number;
  interests?: string[]; // For the algorithm
}

export interface Tweet {
  id: string;
  content: string;
  authorId: string;
  author: User;
  timestamp: string;
  likes: number;
  retweets: number;
  replies: number;
  imageUrl?: string;
  isAiGenerated?: boolean;
  sentiment?: string;
  isDebateMode?: boolean;
  debateContext?: string;
  likedBy?: string[];
  tags?: string[]; // Hashtags for the algorithm
  score?: number; // Calculated relevance score
}

export type ViewMode = 'list' | 'grid';
export type Page = 'home' | 'explore' | 'profile' | 'notifications';
export type FeedType = 'foryou' | 'following';