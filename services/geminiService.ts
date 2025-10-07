
import { GoogleGenAI, Type } from "@google/genai";
import { ModelType } from "../types";

const GEMINI_MODEL = 'gemini-2.5-flash';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (modelType: ModelType): string => {
    let specificInstructions = '';
    switch(modelType) {
        case ModelType.IMAGE:
            specificInstructions = `For Image Generation, focus on vivid visual descriptions. Include details about the subject, setting, art style (e.g., photorealistic, digital art, oil painting), color palette, lighting (e.g., cinematic lighting, soft light), camera angle (e.g., wide shot, close-up), and composition. Use keywords popular in models like Midjourney or Stable Diffusion (e.g., --ar 16:9, 8k, highly detailed).`;
            break;
        case ModelType.TEXT:
            specificInstructions = `For Text Generation, focus on providing clear context, a specific persona or role for the AI (e.g., 'Act as a professional copywriter'), the desired format (e.g., blog post, email, list), tone of voice (e.g., formal, witty, empathetic), and any constraints or key information to include. Clearly define the goal of the text.`;
            break;
        case ModelType.CODE:
            specificInstructions = `For Code Generation, be extremely specific. State the programming language, any required libraries or frameworks, the exact function or component to be created, the expected inputs and outputs, and any constraints or edge cases to handle. Provide examples if possible.`;
            break;
    }

    return `You are a world-class prompt engineering expert. Your task is to analyze a user's simple prompt and the target AI model type, then generate 3 to 5 highly detailed, structured, and improved prompt variations.
    ${specificInstructions}
    Return your response ONLY as a JSON object that matches the provided schema.`;
};


export const refinePrompt = async (initialPrompt: string, modelType: ModelType): Promise<string[]> => {
    try {
        const systemInstruction = getSystemInstruction(modelType);
        const userMessage = `User's initial prompt: "${initialPrompt}"\nTarget AI Model Type: "${modelType}"`;

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: userMessage,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        prompts: {
                            type: Type.ARRAY,
                            description: "An array of 3 to 5 refined prompt strings.",
                            items: {
                                type: Type.STRING,
                                description: "A single, detailed, and refined prompt."
                            }
                        }
                    },
                    required: ["prompts"]
                },
                temperature: 0.8,
            }
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);

        if (result && Array.isArray(result.prompts)) {
            return result.prompts;
        }

        throw new Error("Invalid response format from Gemini API.");

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to communicate with the Gemini API.");
    }
};
