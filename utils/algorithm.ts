import { Tweet, User } from '../types';

/**
 * The "Nebula Matrix" Recommendation Algorithm.
 * Sorts content based on:
 * 1. Recency (Decay factor)
 * 2. Engagement (Viral factor)
 * 3. Affinity (User interest match)
 */
export const getForYouFeed = (allTweets: Tweet[], currentUser: User): Tweet[] => {
  const now = Date.now();
  
  // 1. Analyze User Affinity (What tags do they like?)
  // In a real app, this would query a database of liked interactions.
  // Here, we derive it from their profile interests + local session data.
  const userInterests = new Set(currentUser.interests || ['tech', 'space', 'art']);

  const scoredTweets = allTweets.map(tweet => {
    let score = 0;

    // --- A. Recency Score (Exponential Decay) ---
    // Content loses "heat" over time.
    const msSincePosted = now - new Date(tweet.timestamp).getTime();
    const hoursSincePosted = msSincePosted / (1000 * 60 * 60);
    const recencyScore = 100 / (hoursSincePosted + 2); // Newer = much higher score
    score += recencyScore;

    // --- B. Engagement Score (Social Proof) ---
    // Logarithmic scale so 10k likes isn't 1000x better than 10 likes.
    const engagement = (tweet.likes * 1) + (tweet.retweets * 2) + (tweet.replies * 3);
    const viralScore = Math.log(engagement + 1) * 10;
    score += viralScore;

    // --- C. Affinity Score (Personalization) ---
    // Bonus points if the tweet tags match user interests.
    if (tweet.tags) {
      const matchCount = tweet.tags.filter(tag => userInterests.has(tag)).length;
      score += (matchCount * 15);
    }

    // --- D. Author Affinity ---
    // Bonus if it's the user's own post (so they see what they posted)
    if (tweet.authorId === currentUser.id) {
      score += 20; 
    }

    // --- E. Chaos Factor (Discovery) ---
    // Small random boost to surface unexpected content (Simulated Serendipity).
    score += Math.random() * 5;

    return { ...tweet, score };
  });

  // Sort by score descending
  return scoredTweets.sort((a, b) => (b.score || 0) - (a.score || 0));
};

export const getFollowingFeed = (allTweets: Tweet[], currentUser: User): Tweet[] => {
    // Purely chronological, but filtered (Mocking 'following' logic by author ID for now)
    // In this simulation, we assume user follows 'u_system', 'u_alien', 'u_artist'
    const followingIds = ['u_system', 'u_alien', 'u_artist', currentUser.id];
    
    return allTweets
        .filter(t => followingIds.includes(t.authorId))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};