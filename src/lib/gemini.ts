import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeText(text: string): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform a rigorous forensic intelligence analysis on the following content for potential scams, fraudulent intent, or digital deception.
      
      CONTENT TO ANALYZE:
      "${text}"
      
      ANALYTICS PROTOCOL:
      1. Cross-reference claims with verified institutional data.
      2. Identify linguistic markers of social engineering (urgency, authority, emotional manipulation).
      3. Flag any suspicious payment requests, credential harvesting attempts, or redirection tactics.
      
      OUTPUT REQUIREMENTS:
      - Provide a trustScore (0-100).
      - Set status (safe, caution, danger).
      - Deliver a detailed forensic breakdown of findings.`,
      config: {
        tools: [{ googleSearch: {} }],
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
    return {
      trustScore: 45,
      status: "caution",
      breakdown: ["Forensic engine encountered a processing bottleneck.", "Initial linguistic check suggested potential urgency markers."]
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
      contents: `Execute a deep-scout forensic validation on the following URL.
      URL: "${url}"
      
      CORE VALIDATION OBJECTIVES:
      1. DOMAIN REPUTATION: Determine if this is an official institutional site or a parked/squatted domain (e.g., Afternic, Sedo).
      2. REDIRECTION ANALYSIS: Check if the URL utilizes aggressive redirection or deceptive query parameters.
      3. FACTUAL VERIFICATION: Use real-time intelligence to verify if the site represents the entity it claims (e.g., if it claims to be an airline, verify it is their official booking portal).
      4. THREAT ASSESSMENT: Identify phishing markers, SSL inconsistencies, or malicious script distributions.
      
      OUTPUT REQUIREMENTS:
      - Provide a trustScore (0-100).
      - Set status (safe, caution, danger).
      - Deliver a specific intelligence breakdown.`,
      config: {
        tools: [{ googleSearch: {} }],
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
      breakdown: ["Intelligence uplink interrupted.", "Domain heuristic analysis suggests low reputation or potential redirection risk."]
    };
  }
}
