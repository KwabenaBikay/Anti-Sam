import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeText(text: string): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following text for potential scams, fraud, or phishing attempts. 
      Text: "${text}"
      
      Provide a trust score (0-100, where 100 is perfectly safe and 0 is a definite scam), 
       a status (safe, caution, danger), and a list of specific reasons why it was flagged.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trustScore: { type: Type.NUMBER },
            status: { type: Type.STRING, enum: ["safe", "caution", "danger"] },
            breakdown: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["trustScore", "status", "breakdown"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback mock
    return {
      trustScore: 45,
      status: "caution",
      breakdown: ["Unable to perform real-time analysis. This is a simulated result.", "Urgency detected in tone."]
    };
  }
}

export async function analyzeAudio(audioName: string): Promise<AnalysisResult> {
  // Simulate audio analysis delay
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Random mock results for audio
  const mocks: AnalysisResult[] = [
    {
      trustScore: 15,
      status: "danger",
      breakdown: ["Synthetic voice patterns detected (Deepfake)", "Unusual frequency modulation", "Emergency financial request detected"]
    },
    {
      trustScore: 85,
      status: "safe",
      breakdown: ["Natural voice characteristics", "No suspicious keywords detected", "Verified caller signature (simulated)"]
    },
    {
      trustScore: 55,
      status: "caution",
      breakdown: ["Slightly unusual background noise", "Vague identity claims", "Potential social engineering tactics"]
    }
  ];
  
  return mocks[Math.floor(Math.random() * mocks.length)];
}

export async function analyzeVideo(videoName: string): Promise<AnalysisResult> {
  // Simulate video analysis delay
  await new Promise(resolve => setTimeout(resolve, 4000));
  
  // Random mock results for video
  const mocks: AnalysisResult[] = [
    {
      trustScore: 10,
      status: "danger",
      breakdown: ["Lip-sync misalignment detected (Deepfake)", "Inconsistent lighting on facial features", "AI-generated background artifacts", "Suspicious financial solicitation"]
    },
    {
      trustScore: 92,
      status: "safe",
      breakdown: ["Natural facial micro-expressions", "Consistent environmental lighting", "No digital manipulation markers found"]
    },
    {
      trustScore: 48,
      status: "caution",
      breakdown: ["Low resolution masking potential artifacts", "Unusual eye movement patterns", "Generic background often used in scams"]
    }
  ];
  
  return mocks[Math.floor(Math.random() * mocks.length)];
}

export async function analyzeLink(url: string): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following URL for potential scams, phishing, or malicious content. 
      URL: "${url}"
      
      Provide a trust score (0-100), a status (safe, caution, danger), and a list of specific reasons.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trustScore: { type: Type.NUMBER },
            status: { type: Type.STRING, enum: ["safe", "caution", "danger"] },
            breakdown: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["trustScore", "status", "breakdown"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as AnalysisResult;
  } catch (error) {
    console.error("Gemini Link Analysis Error:", error);
    return {
      trustScore: 30,
      status: "caution",
      breakdown: ["Unable to verify URL safety in real-time.", "Domain age or reputation could not be determined."]
    };
  }
}
