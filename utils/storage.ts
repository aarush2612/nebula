import { Tweet, User } from '../types';
import { supabase } from '../supabaseClient';

// --- CLOUD FUNCTIONS ---

export const getCurrentUser = (): User | null => {
  const stored = localStorage.getItem('nebula_session_user');
  if (stored) return JSON.parse(stored);
  return null;
};

export const createAccount = async (name: string, handle: string): Promise<User> => {
  const cleanHandle = handle.replace('@', '').toLowerCase();
  
  const { data: existingUser } = await supabase
    .from('profiles')
    .select('*')
    .eq('handle', cleanHandle)
    .single();

  if (existingUser) {
    const user: User = {
      id: existingUser.id,
      name: existingUser.name,
      handle: existingUser.handle,
      avatar: existingUser.avatar,
      bio: existingUser.bio,
      joined: existingUser.created_at,
      followers: 0,
      following: 0,
      interests: existingUser.interests || ['tech']
    };
    localStorage.setItem('nebula_session_user', JSON.stringify(user));
    return user;
  }

  const newUser = {
    name,
    handle: cleanHandle,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
    bio: 'Just landed in the Nebula.',
    interests: ['tech', 'space']
  };

  const { data, error } = await supabase
    .from('profiles')
    .insert([newUser])
    .select()
    .single();

  if (error) throw error;

  const user: User = {
    id: data.id,
    name: data.name,
    handle: data.handle,
    avatar: data.avatar,
    bio: data.bio,
    joined: data.created_at,
    followers: 0,
    following: 0,
    interests: data.interests
  };

  localStorage.setItem('nebula_session_user', JSON.stringify(user));
  return user;
};

export const logout = () => {
  localStorage.removeItem('nebula_session_user');
};

export const getTweets = async (): Promise<Tweet[]> => {
  const { data, error } = await supabase
    .from('tweets')
    .select(`
      *,
      profiles:author_id (
        id, name, handle, avatar, bio
      )
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching tweets:", error);
    return [];
  }

  return data.map((row: any) => ({
    id: row.id,
    content: row.content,
    authorId: row.author_id,
    author: {
      id: row.profiles.id,
      name: row.profiles.name,
      handle: row.profiles.handle,
      avatar: row.profiles.avatar,
      bio: row.profiles.bio,
    },
    timestamp: row.created_at,
    likes: row.likes,
    retweets: row.retweets,
    replies: row.replies,
    imageUrl: row.image_url,
    sentiment: row.sentiment,
    isAiGenerated: !!row.image_url,
    tags: row.tags || [],
    likedBy: row.liked_by || []
  }));
};

export const saveTweet = async (tweet: Tweet): Promise<void> => {
  const { error } = await supabase
    .from('tweets')
    .insert([{
      content: tweet.content,
      author_id: tweet.authorId,
      image_url: tweet.imageUrl,
      sentiment: tweet.sentiment,
      tags: tweet.tags,
      likes: 0,
      retweets: 0,
      replies: 0,
      created_at: new Date().toISOString()
    }]);

  if (error) console.error("Error posting tweet:", error);
};

export const saveReply = async (tweetId: string, content: string, userId: string): Promise<void> => {
    // 1. Save the reply
    const { error } = await supabase.from('replies').insert({
        tweet_id: tweetId,
        author_id: userId,
        content: content
    });
    
    if (error) {
        console.error("Error saving reply:", error);
        return;
    }

    // 2. Increment the reply count on the main tweet
    const { data: t } = await supabase.from('tweets').select('replies').eq('id', tweetId).single();
    if(t) {
         await supabase.from('tweets').update({ replies: t.replies + 1 }).eq('id', tweetId);
    }
};

export const deleteTweet = async (tweetId: string): Promise<void> => {
    await supabase.from('tweets').delete().eq('id', tweetId);
};

export const toggleLikeTweet = async (tweetId: string, userId: string): Promise<void> => {
  const { data: tweet } = await supabase
    .from('tweets')
    .select('likes, liked_by')
    .eq('id', tweetId)
    .single();

  if (!tweet) return;

  const likedBy = tweet.liked_by || [];
  const isLiked = likedBy.includes(userId);
  
  let newLikes = tweet.likes;
  let newLikedBy = [...likedBy];

  if (isLiked) {
    newLikes = Math.max(0, newLikes - 1);
    newLikedBy = newLikedBy.filter(id => id !== userId);
  } else {
    newLikes = newLikes + 1;
    newLikedBy.push(userId);
  }

  await supabase
    .from('tweets')
    .update({ likes: newLikes, liked_by: newLikedBy })
    .eq('id', tweetId);
};

export const retweetTweet = async (tweetId: string): Promise<void> => {
    const { data: tweet } = await supabase.from('tweets').select('retweets').eq('id', tweetId).single();
    if(tweet) {
        await supabase.from('tweets').update({ retweets: tweet.retweets + 1 }).eq('id', tweetId);
    }
};

export const generateSyntheticTweet = async (): Promise<Tweet | null> => {
    return null;
};