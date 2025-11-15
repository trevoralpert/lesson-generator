// Load environment variables first
import dotenv from 'dotenv';
import { resolve } from 'path';
dotenv.config({ path: resolve(process.cwd(), '.env') });

import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiClient {
  private client: GoogleGenerativeAI;
  private model: any;
  
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = this.client.getGenerativeModel({ 
      model: "gemini-2.5-pro",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 32768, // Increased from 8192 to handle longer lessons
      },
    });
  }
  
  async generateContent(prompt: string, temperature: number = 0.7): Promise<string> {
    try {
      // Update temperature if different from default
      if (temperature !== 0.7) {
        this.model = this.client.getGenerativeModel({ 
          model: "gemini-2.5-pro",
          generationConfig: {
            temperature,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 32768, // Increased from 8192 to handle longer lessons
          },
        });
      }
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating content with Gemini:', error);
      throw new Error(`Failed to generate content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  async generateContentWithRetry(
    prompt: string, 
    maxRetries: number = 3,
    temperature: number = 0.7
  ): Promise<string> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.generateContent(prompt, temperature);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        console.error(`Attempt ${attempt} failed:`, error);
        
        if (attempt < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw new Error(`Failed after ${maxRetries} attempts: ${lastError?.message}`);
  }
  
  async generateJSON<T>(prompt: string, temperature: number = 0.7): Promise<T> {
    const jsonPrompt = `${prompt}

IMPORTANT: Respond with ONLY valid JSON. Do not include any markdown formatting, explanations, or text outside the JSON object.`;
    
    const response = await this.generateContentWithRetry(jsonPrompt, 3, temperature);
    
    try {
      // Remove any potential markdown code blocks
      const cleanedResponse = response
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      
      return JSON.parse(cleanedResponse) as T;
    } catch (error) {
      console.error('Failed to parse JSON response:', response);
      throw new Error('Invalid JSON response from Gemini');
    }
  }
}

// Singleton instance
let geminiClientInstance: GeminiClient | null = null;

export function getGeminiClient(): GeminiClient {
  if (!geminiClientInstance) {
    geminiClientInstance = new GeminiClient();
  }
  return geminiClientInstance;
}
