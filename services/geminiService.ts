import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the "vibe" (sentiment/tone) of a text.
 */
export const checkVibe = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the sentiment and tone of the following social media post. 
      Return a VERY SHORT (max 5 words) description of the "vibe" followed by a matching emoji. 
      Example: "Sarcastic and biting 🐍" or "Wholesome and sweet 🌸".
      
      Post: "${text}"`,
    });
    return response.text || "Unknown Vibe 😐";
  } catch (error) {
    console.error("Vibe Check Failed:", error);
    return "Vibe Check Failed ❌";
  }
};

/**
 * Generates a counter-argument for "Debate Mode".
 */
export const generateDebate = async (originalPost: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro for better reasoning
      contents: `You are a professional debater. Read the following tweet and provide a witty, 
      constructive, and sharp counter-argument (max 280 chars). Do not be mean, but be challenging.
      
      Tweet: "${originalPost}"`,
    });
    return response.text || "Could not generate debate.";
  } catch (error) {
    console.error("Debate Generation Failed:", error);
    return "AI is taking a break 😴";
  }
};

/**
 * Generates an image visualization of the text.
 */
export const visualizeTweet = async (text: string): Promise<string | null> => {
  try {
    // Using generateContent with gemini-2.5-flash-image for visual generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Generate a high-quality, abstract or literal artistic representation of this tweet's concept: "${text}".`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: '1:1',
        },
      },
    });

    // Extract base64 image from response parts
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Visualizer Failed:", error);
    return null;
  }
};