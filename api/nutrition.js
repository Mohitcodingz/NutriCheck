import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { food } = req.body || {};
  if (!food || typeof food !== "string") {
    return res.status(400).json({ error: "Enter a food item first." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Estimate total calories and protein (g) for: "${food}". Handle minor spelling typos naturally and use standard Indian/household portions if weights are omitted.`,
      config: {
        thinkingConfig: { thinkingLevel: "MINIMAL" },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalCalories: { type: Type.NUMBER },
            totalProtein: { type: Type.NUMBER },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                },
                required: ["name", "calories", "protein"],
              },
            },
          },
          required: ["totalCalories", "totalProtein", "items"],
        },
      },
    });

    const data = JSON.parse(response.text);
    return res.status(200).json(data);
  } catch (err) {
    console.error("Gemini API error:", err);
    return res.status(500).json({ error: "Could not calculate nutrition." });
  }
}