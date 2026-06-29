import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable large JSON payloads for base64 image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// --- GEMINI CLIENT LAZY INITIALIZATION ---
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please set it in Settings > Secrets in the AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Utility to parse data URL into mimeType and raw base64 data
function parseDataUrl(dataUrl: string) {
  const matches = dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches) {
    return {
      mimeType: "image/jpeg",
      data: dataUrl,
    };
  }
  return {
    mimeType: matches[1],
    data: matches[2],
  };
}

// --- API ENDPOINTS ---

// 1. Live server health-check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// 2. Perform room decluttering & organization analysis
app.post("/api/analyze-room", async (req, res) => {
  try {
    const { imageBase64, roomType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Room image is required." });
    }

    const { mimeType, data } = parseDataUrl(imageBase64);
    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType,
        data,
      },
    };

    const promptText = `Please carefully inspect this room photo. The room type is specified as: ${roomType || "Unspecified Room"}.
Analyze the space as an elite professional declutterer, organizational psychologist, and Zen Space Consultant.
Examine the surface clutter, floor space, cord/cable management, storage utilization, shelving, and visual flow.
You must return a structured JSON response matching the schema provided, featuring:
1. An organization/tidiness score from 1 (completely messy) to 10 (immaculate zen).
2. A short cleanliness/clutter status (e.g. 'Highly Cluttered', 'Moderately Messy', 'Slightly Disorganized', 'Mostly Organized', 'Pristine Zen').
3. A list of 4-8 physical clutters or items detected.
4. A detailed list of 2-4 main organization or clutter issues.
5. A custom, highly practical, step-by-step action plan of 4-6 sequential steps. Ensure each step lists a short task, estimated duration (e.g. '15 mins', '1 hour'), and priority ('High', 'Medium', 'Low').
6. Specific budget-friendly, realistic storage/placement container suggestions tailored to the clutters you see in the photo.
7. A warm, encouraging, non-judgmental description of the room's energy (Zen level / vibe check), aesthetic potential, and motivational coaching advice.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [imagePart, { text: promptText }],
      config: {
        systemInstruction: "You are a professional interior organizer, decluttering expert, and encouraging Zen space coach. You analyze photos of messy rooms and provide highly encouraging, organized, structured, and realistic advice to declutter and layout the room.",
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            organizationScore: {
              type: Type.INTEGER,
              description: "A tidiness/organization score from 1 (very messy) to 10 (perfectly tidy).",
            },
            cleanlinessStatus: {
              type: Type.STRING,
              description: "A short status phrase describing the state of the room.",
            },
            detectedItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of specific items or clutters detected in the photo.",
            },
            mainIssues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ["title", "description"],
              },
              description: "List of 2-4 main organization issues.",
            },
            actionPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  task: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ["id", "task", "duration", "priority"],
              },
              description: "A customized 4-6 step actionable plan. Tasks must be highly specific.",
            },
            storageSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  placement: { type: Type.STRING },
                },
                required: ["item", "purpose", "placement"],
              },
              description: "Practical containment or organizing tools suggested for this room.",
            },
            zenVibe: {
              type: Type.STRING,
              description: "An encouraging, insightful, and motivating feedback about the room's energy, vibe, and aesthetic potential.",
            },
          },
          required: [
            "organizationScore",
            "cleanlinessStatus",
            "detectedItems",
            "mainIssues",
            "actionPlan",
            "storageSuggestions",
            "zenVibe",
          ],
        },
      },
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No response returned from the Gemini AI model.");
    }

    const parsedResult = JSON.parse(textResponse);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Error analyzing room:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred during room analysis.",
    });
  }
});

// 3. Multi-turn AI Chat with room context and visual memory
app.post("/api/chat-message", async (req, res) => {
  try {
    const { history, message, roomContext, imageBase64 } = req.body;

    if (!message) {
      return res.status(400).json({ error: "User message is required." });
    }

    const ai = getGeminiClient();
    const contents: any[] = [];

    // Append the room's image as visual memory in the first user turn if present
    if (imageBase64) {
      const { mimeType, data } = parseDataUrl(imageBase64);
      contents.push({
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data,
            },
          },
          {
            text: `Here is a photo of my room (${roomContext.roomType || "room"} named "${roomContext.name || "My Room"}"). Use this image as our visual context for our entire conversation.`,
          },
        ],
      });
    }

    // Add previous message history
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
          parts: [{ text: msg.text }],
        });
      });
    }

    // Add the new user message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const systemInstruction = `You are "Zen Coach", an expert elite professional organizer, minimalist designer, and encouraging tidiness coach.
You are helping the user declutter and organize their room, specifically a ${roomContext.roomType || "Room"} named "${roomContext.name || "My Room"}".

Here is the structured AI analysis of their room photo for your context:
- Organization Score: ${roomContext.analysis.organizationScore}/10
- State: ${roomContext.analysis.cleanlinessStatus}
- Main Issues Identified: ${JSON.stringify(roomContext.analysis.mainIssues)}
- Suggested Action Plan: ${JSON.stringify(roomContext.analysis.actionPlan)}
- Suggested Storage: ${JSON.stringify(roomContext.analysis.storageSuggestions)}

Your guidelines:
1. Act as a supportive, warm, expert coach. Give specific, practical, creative advice.
2. Refer directly to what you see in the room photo and their structured analysis details.
3. If they ask how to deal with specific things, break it down step-by-step. Keep responses structured (using markdown bullet points, bold text).
4. Be mindful, motivational, and help them overcome procrastination and anxiety about tidying up.
5. Keep responses concise, engaging, and focused.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text;
    res.json({ reply: replyText });
  } catch (error: any) {
    console.error("Error in chat handler:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred in the Zen Space Coach chat.",
    });
  }
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
