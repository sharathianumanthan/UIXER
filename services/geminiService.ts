import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, DesignSuggestion, ModelType } from "../types";

const parseJSON = (text: string) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
      return JSON.parse(jsonMatch[1]);
    }
    throw new Error("Failed to parse JSON response");
  }
};

export const analyzeImageSaliency = async (
  base64Image: string,
  modelType: ModelType
): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  // Different instructions based on selected "model" to simulate different behaviors
  let focusInstruction = "";
  if (modelType === ModelType.GRAD_CAM) {
    focusInstruction = "Identify actionable UI elements (buttons, inputs, links). Simulate a gradient class activation map.";
  } else if (modelType === ModelType.DEEP_SALIENCY) {
    focusInstruction = "Simulate biological eye-tracking. Focus on faces, high contrast areas, and bright colors.";
  } else {
    focusInstruction = "Simulate cognitive reading flow. Focus on headers, images, and text blocks in scanning patterns.";
  }

  const prompt = `
    Analyze this UI screenshot to generate a predictive visual saliency heatmap (eye-tracking simulation).
    ${focusInstruction}

    Return a JSON object containing:
    1. 'points': An array of EXACTLY 25 attention points. This is crucial for a smooth heatmap.
       - 'label': Name of the element (e.g., 'Hero CTA', 'Nav Logo').
       - 'x': X coordinate center (0-100 percentage of image width).
       - 'y': Y coordinate center (0-100 percentage of image height).
       - 'intensity': Probability of fixation (0.3 to 1.0). Higher means more eyes land here. Ensure high accumulation in key areas to create "hot spots".
       - 'width': Approximate spread of attention width (percentage 5-20).
       - 'height': Approximate spread of attention height (percentage 5-20).
    2. 'attentionScore': Overall layout effectiveness score (0-100).
    3. 'clarityScore': How clear the UI is (0-100).
    4. 'dominantFlow': The likely scanning pattern (e.g., 'F-Pattern', 'Z-Pattern').
    5. 'description': A brief 2-sentence summary of the visual hierarchy.
  `;

  // Define schema for structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      points: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            x: { type: Type.NUMBER },
            y: { type: Type.NUMBER },
            intensity: { type: Type.NUMBER },
            width: { type: Type.NUMBER },
            height: { type: Type.NUMBER },
          },
          required: ["x", "y", "intensity"],
        },
      },
      attentionScore: { type: Type.NUMBER },
      clarityScore: { type: Type.NUMBER },
      dominantFlow: { type: Type.STRING },
      description: { type: Type.STRING },
    },
    required: ["points", "attentionScore", "clarityScore", "dominantFlow", "description"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: base64Image.split(",")[1], // Remove data URL prefix
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return parseJSON(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const getDesignSuggestions = async (base64Image: string): Promise<DesignSuggestion[]> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key is missing");
  
    const ai = new GoogleGenAI({ apiKey });
  
    const prompt = `
      Act as a senior UI/UX expert. Analyze this UI screenshot and provide 3 to 5 concrete, actionable design improvements.
      Focus on standard principles like Hierarchy, Contrast, Whitespace, Accessibility, Alignment, and Consistency.
      
      For each suggestion provide:
      - title: A short, punchy title (e.g., "Increase Contrast on CTA").
      - description: Specific advice on what to change and why.
      - principle: The design principle involved (e.g. "Color Theory", "Fitts's Law").
      - impact: One of 'High', 'Medium', 'Low'.
    `;
  
    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            principle: { type: Type.STRING },
            impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
        },
        required: ["title", "description", "principle", "impact"]
      }
    };
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/png",
                data: base64Image.split(",")[1],
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.5,
        },
      });
  
      const text = response.text;
      if (!text) throw new Error("No response from AI");
  
      return parseJSON(text) as DesignSuggestion[];
    } catch (error) {
      console.error("Gemini Suggestions Error:", error);
      throw error;
    }
  };