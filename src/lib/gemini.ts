import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function formatComplaint(issue: string, factors: any) {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Format this emergency complaint into a professional medical triage summary. 
      Issue: ${issue}
      Factors: ${JSON.stringify(factors)}
      Provide a concise, structured summary.`,
    });
    return response.text;
  } catch (error) {
    console.error("AI Formatting error:", error);
    return issue;
  }
}

export async function suggestResourceAllocation(formattedIssue: string) {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this medical triage summary, suggest the most appropriate emergency resources (e.g., Ambulance, Fire Truck, Specialized Medical Team, etc.).
      Summary: ${formattedIssue}
      Provide a short recommendation.`,
    });
    return response.text;
  } catch (error) {
    console.error("AI Allocation error:", error);
    return "Standard Emergency Response Team";
  }
}
