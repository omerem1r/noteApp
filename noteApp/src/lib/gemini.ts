import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function processText(text: string, instruction: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: `${instruction}\n\n${text}` }]
        }
      ],
      config: {
        temperature: 0.7,
      }
    });

    return response.text ?? "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function translateToEnglish(text: string) {
  return processText(text, "Translate the following text to English, maintaining the original tone and context. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.");
}

export async function correctGrammar(text: string) {
  return processText(text, "Correct the grammar, syntax, and punctuation of the following text while keeping the original meaning. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.");
}

export async function rewriteText(text: string, style: string, customInstruction?: string) {
  let prompt = `Rewrite the following text in a ${style} style.`;
  if (style === "AI Custom" && customInstruction) {
    prompt = `Do not add any introduction, explanation, or extra text but Rewrite the following text based on this instruction: ${customInstruction}`;
  } else if (style === "Formal") {
    prompt = "Rewrite the following text to be professional, polished, and formal. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.";
  } else if (style === "Casual") {
    prompt = "Rewrite the following text to be friendly, relaxed, and casual. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.";
  } else if (style === "Short") {
    prompt = "Rewrite the following text to be concise and direct. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.";
  } else if (style === "Descriptive") {
    prompt = "Rewrite the following text to be vivid and detailed. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.";
  } else if (style === "Academic") {
    prompt = "Rewrite the following text to be scholarly and precise. Return ONLY the rewritten text. Do not add any introduction, explanation, or extra text.";
  }
  
  return processText(text, prompt);
}

export async function extractTextFromImage(base64Data: string, mimeType: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType
              }
            },
            {
              text: "Extract all the text from this image and return it as a plain text string. Do not add any introduction, explanation, or extra text. If there is no text in the image, return an empty string."
            }
          ]
        }
      ],
      config: {
        temperature: 0.1,
      }
    });

    return response.text ?? "";
  } catch (error) {
    console.error("Gemini OCR Error:", error);
    throw error;
  }
}
