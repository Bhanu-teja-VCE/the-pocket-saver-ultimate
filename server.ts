import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

interface MessageHistory {
  role: string;
  text: string;
}

async function generateWithGroq(
  apiKey: string,
  systemInstruction: string,
  history: MessageHistory[],
  prompt: string
): Promise<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemInstruction },
        ...history.map((msg) => ({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.text,
        })),
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const errResponse = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new Error(errResponse.error?.message || `Groq API responded with status ${response.status}`);
  }

  const resData = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return resData.choices?.[0]?.message?.content || "";
}

async function parseWithGroq(
  apiKey: string,
  systemInstruction: string,
  text: string
): Promise<{ amount?: number; description?: string; category?: string; type?: string; date?: string }> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 300,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq Parse returned status ${response.status}`);
  }

  const resData = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const replyText = resData.choices?.[0]?.message?.content || "";
  return JSON.parse(replyText.trim()) as { amount?: number; description?: string; category?: string; type?: string; date?: string };
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    config: unknown;
  }
) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: unknown = null;

  for (const model of models) {
    try {
      console.log(`[AI Fallback] Attempting generateContent with model: ${model}`);
      const response = await ai.models.generateContent({
        model,
        contents: params.contents as Parameters<typeof ai.models.generateContent>[0]["contents"],
        config: params.config as Parameters<typeof ai.models.generateContent>[0]["config"],
      });
      console.log(`[AI Fallback] Success with model: ${model}`);
      return response;
    } catch (err: unknown) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Fallback] Model ${model} failed:`, errMsg);
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing middleware
  app.use(express.json());

  // API health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // 1. Ask Financial Coach API
  app.post("/api/gemini/coach", async (req, res) => {
    try {
      const { prompt, history, contextData, provider, geminiApiKey, groqApiKey } = req.body;
      const activeProvider = provider || "gemini";

      const systemInstruction = `
You are PocketCoach AI, a premium, intelligent personal finance advisor.
You are helping the user manage their money, budget, and savings. 
Use a friendly, encouraging, professional, and highly analytical tone.

Current Financial Context:
- Current Balance: $${Number(contextData?.balance || 0).toFixed(2)}
- Total Income: $${Number(contextData?.totalIncome || 0).toFixed(2)}
- Total Expenses: $${Number(contextData?.totalExpenses || 0).toFixed(2)}
- Active Savings Goals: ${JSON.stringify(contextData?.goals || [])}
- Monthly Category Budgets (Limit set vs Current Spend): ${JSON.stringify(contextData?.categorySpend || {})}
- Recent Transactions (Past 20): ${JSON.stringify(contextData?.recentTransactions || [])}

Guidelines:
- Analyze their spending and warn them if they are close to or over budget.
- Give constructive, actionable advice (e.g. "You've spent 92% of your Utilities budget. Consider unplugging devices or checking for service plans").
- If they ask about saving, calculate how long it will take to hit their Savings Goals based on current cashflow.
- Keep responses relatively brief (2-4 paragraphs) and structured using clean markdown format.
`;

      const runGroq = async () => {
        const apiKey = groqApiKey || process.env.GROQ_API_KEY;
        if (!apiKey) throw new Error("API_KEY_MISSING_GROQ");
        return await generateWithGroq(apiKey, systemInstruction, history, prompt);
      };

      const runGemini = async () => {
        const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error("API_KEY_MISSING_GEMINI");

        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });

        const contents = [
          ...history.map((msg: { role: string; text: string }) => ({
            role: msg.role === "user" ? ("user" as const) : ("model" as const),
            parts: [{ text: msg.text }],
          })),
          {
            role: "user" as const,
            parts: [{ text: prompt }],
          },
        ];

        const response = await generateContentWithFallback(ai, {
          contents,
          config: {
            systemInstruction,
            maxOutputTokens: 500,
          },
        });

        return response.text || "";
      };

      // Try active provider first
      if (activeProvider === "groq") {
        try {
          console.log("[AI Engine] Attempting Groq for coach request...");
          const text = await runGroq();
          return res.json({ text });
        } catch (groqErr: unknown) {
          const groqErrMsg = groqErr instanceof Error ? groqErr.message : String(groqErr);
          console.warn("[AI Engine] Groq failed, attempting Gemini fallback:", groqErrMsg);
          try {
            const text = await runGemini();
            return res.json({ text });
          } catch (geminiErr: unknown) {
            const geminiErrMsg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
            console.error("[AI Engine] Both Groq and Gemini failed:", geminiErrMsg);
            // Propagate the specific error
            if (groqErrMsg === "API_KEY_MISSING_GROQ" && geminiErrMsg === "API_KEY_MISSING_GEMINI") {
              return res.status(400).json({ error: "API_KEY_MISSING", provider: "groq" });
            }
            throw new Error(`Both Groq and Gemini failed. Groq error: ${groqErrMsg}. Gemini error: ${geminiErrMsg}`);
          }
        }
      } else {
        // Default to Gemini
        try {
          console.log("[AI Engine] Attempting Gemini for coach request...");
          const text = await runGemini();
          return res.json({ text });
        } catch (geminiErr: unknown) {
          const geminiErrMsg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
          console.warn("[AI Engine] Gemini failed, attempting Groq fallback:", geminiErrMsg);
          try {
            const text = await runGroq();
            return res.json({ text });
          } catch (groqErr: unknown) {
            const groqErrMsg = groqErr instanceof Error ? groqErr.message : String(groqErr);
            console.error("[AI Engine] Both Gemini and Groq failed:", groqErrMsg);
            if (geminiErrMsg === "API_KEY_MISSING_GEMINI" && groqErrMsg === "API_KEY_MISSING_GROQ") {
              return res.status(400).json({ error: "API_KEY_MISSING", provider: "gemini" });
            }
            throw new Error(`Both Gemini and Groq failed. Gemini error: ${geminiErrMsg}. Groq error: ${groqErrMsg}`);
          }
        }
      }
    } catch (err) {
      const errorObj = err as Error;
      console.error("Coach error:", errorObj);
      res.status(500).json({ error: errorObj.message || "Internal server error" });
    }
  });

  // 2. Parse Natural Language Transaction API
  app.post("/api/gemini/parse", async (req, res) => {
    const { text = "", provider, geminiApiKey, groqApiKey } = req.body;
    const activeProvider = provider || "gemini";

    const normalizeCategory = (cat: string, type: "income" | "expense"): string => {
      if (!cat) return "General";
      const normalized = cat.trim().toLowerCase();
      
      const allowedExpenses = ["Food", "Utilities", "Rent", "Shopping", "Entertainment", "Travel", "Healthcare", "General"];
      const allowedIncomes = ["Salary", "Investments", "General"];

      if (type === "income") {
        const found = allowedIncomes.find(c => c.toLowerCase() === normalized);
        if (found) return found;
        
        if (normalized.includes("sal")) return "Salary";
        if (normalized.includes("invest") || normalized.includes("stock") || normalized.includes("dividend") || normalized.includes("crypto")) return "Investments";
        return "General";
      } else {
        const found = allowedExpenses.find(c => c.toLowerCase() === normalized);
        if (found) return found;

        if (
          normalized.includes("food") || 
          normalized.includes("piz") || 
          normalized.includes("eat") || 
          normalized.includes("din") || 
          normalized.includes("lunch") || 
          normalized.includes("breakfast") || 
          normalized.includes("restaurant") || 
          normalized.includes("cafe") || 
          normalized.includes("coffee") || 
          normalized.includes("grocery") || 
          normalized.includes("groceries") || 
          normalized.includes("snack") || 
          normalized.includes("tea") || 
          normalized.includes("swiggy") || 
          normalized.includes("zomato") || 
          normalized.includes("burger")
        ) return "Food";

        if (
          normalized.includes("bill") || 
          normalized.includes("elect") || 
          normalized.includes("water") || 
          normalized.includes("wifi") || 
          normalized.includes("internet") || 
          normalized.includes("recharge") || 
          normalized.includes("util") || 
          normalized.includes("power") || 
          normalized.includes("gas")
        ) return "Utilities";

        if (
          normalized.includes("rent") || 
          normalized.includes("room") || 
          normalized.includes("pg") || 
          normalized.includes("flat") || 
          normalized.includes("lease")
        ) return "Rent";

        if (
          normalized.includes("shop") || 
          normalized.includes("backp") || 
          normalized.includes("bag") || 
          normalized.includes("shirt") || 
          normalized.includes("pant") || 
          normalized.includes("clothe") || 
          normalized.includes("shoes") || 
          normalized.includes("jacket") || 
          normalized.includes("amazon") || 
          normalized.includes("flipk") || 
          normalized.includes("myntra") || 
          normalized.includes("buy")
        ) return "Shopping";

        if (
          normalized.includes("entertain") || 
          normalized.includes("mov") || 
          normalized.includes("film") || 
          normalized.includes("show") || 
          normalized.includes("concert") || 
          normalized.includes("netflix") || 
          normalized.includes("spotify") || 
          normalized.includes("youtube") || 
          normalized.includes("game") || 
          normalized.includes("gaming") || 
          normalized.includes("music")
        ) return "Entertainment";

        if (
          normalized.includes("travel") || 
          normalized.includes("trip") || 
          normalized.includes("flight") || 
          normalized.includes("bus") || 
          normalized.includes("cab") || 
          normalized.includes("uber") || 
          normalized.includes("ola") || 
          normalized.includes("taxi") || 
          normalized.includes("metro") || 
          normalized.includes("ticket") || 
          normalized.includes("petrol") || 
          normalized.includes("fuel")
        ) return "Travel";

        if (
          normalized.includes("health") || 
          normalized.includes("med") || 
          normalized.includes("doc") || 
          normalized.includes("hosp") || 
          normalized.includes("pharma") || 
          normalized.includes("clinic") || 
          normalized.includes("dentist")
        ) return "Healthcare";

        return "General";
      }
    };
    
    const localRegexParse = (input: string) => {
      const amountRegex = /(\d+(?:\.\d{1,2})?)/;
      const amountMatch = input.match(amountRegex);
      const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
      
      let type: "income" | "expense" = "expense";
      let category = "General";
      const description = input;
      
      const lowerText = input.toLowerCase();
      if (
        lowerText.includes("got") ||
        lowerText.includes("received") ||
        lowerText.includes("bonus") ||
        lowerText.includes("earned") ||
        lowerText.includes("income") ||
        lowerText.includes("+") ||
        lowerText.includes("salary") ||
        lowerText.includes("dividend") ||
        lowerText.includes("interest") ||
        lowerText.includes("stipend") ||
        lowerText.includes("cashback")
      ) {
        type = "income";
        category = normalizeCategory(lowerText, "income");
      } else {
        type = "expense";
        category = normalizeCategory(lowerText, "expense");
      }
      
      return {
        amount,
        description,
        category,
        type,
        date: new Date().toISOString().split("T")[0],
        isFallback: true,
      };
    };

    const systemInstruction = `
You are a transaction parser. Extract data from natural language and return it strictly as a JSON object.

Allowed Categories for expenses: "Food", "Utilities", "Rent", "Shopping", "Entertainment", "Travel", "Healthcare", "General".
Allowed Categories for income: "Salary", "Investments", "General".

Allowed Types: "income" or "expense".

JSON format to return:
{
  "amount": number (positive float),
  "description": "string describing the item/event",
  "category": "one of the allowed categories above",
  "type": "income" | "expense",
  "date": "YYYY-MM-DD" (use the current date ${new Date().toISOString().split("T")[0]} as default unless specified)
}

Do not return any markdown code block formatting (like \`\`\`json). Just return the raw JSON string. If you cannot parse it, default to a category of "General" and type "expense".
`;

    const runParseGroq = async () => {
      const apiKey = groqApiKey || process.env.GROQ_API_KEY;
      if (!apiKey) throw new Error("API_KEY_MISSING_GROQ");
      return await parseWithGroq(apiKey, systemInstruction, text);
    };

    const runParseGemini = async () => {
      const apiKey = geminiApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API_KEY_MISSING_GEMINI");

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const response = await generateContentWithFallback(ai, {
        contents: text,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          maxOutputTokens: 150,
        },
      });

      if (!response.text) {
        throw new Error("Empty response");
      }

      return JSON.parse(response.text.trim());
    };

    try {
      let data: { amount?: number; description?: string; category?: string; type?: string; date?: string } | null = null;

      if (activeProvider === "groq") {
        try {
          console.log("[AI Parse] Attempting Groq parse...");
          data = await runParseGroq();
        } catch (groqErr: unknown) {
          const groqErrMsg = groqErr instanceof Error ? groqErr.message : String(groqErr);
          console.warn("[AI Parse] Groq parse failed, attempting Gemini fallback:", groqErrMsg);
          try {
            data = await runParseGemini();
          } catch (geminiErr: unknown) {
            const geminiErrMsg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
            console.error("[AI Parse] Both Groq and Gemini parse failed:", geminiErrMsg);
            throw new Error("Both Groq and Gemini parse failed");
          }
        }
      } else {
        try {
          console.log("[AI Parse] Attempting Gemini parse...");
          data = await runParseGemini();
        } catch (geminiErr: unknown) {
          const geminiErrMsg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
          console.warn("[AI Parse] Gemini parse failed, attempting Groq fallback:", geminiErrMsg);
          try {
            data = await runParseGroq();
          } catch (groqErr: unknown) {
            const groqErrMsg = groqErr instanceof Error ? groqErr.message : String(groqErr);
            console.error("[AI Parse] Both Gemini and Groq parse failed:", groqErrMsg);
            throw new Error("Both Gemini and Groq parse failed");
          }
        }
      }

      if (!data) {
        throw new Error("No parsed data returned");
      }

      const finalType = data.type === "income" || data.type === "expense" ? data.type : "expense";
      return res.json({
        amount: Number(data.amount) || 0,
        description: data.description || text,
        category: normalizeCategory(data.category, finalType),
        type: finalType,
        date: data.date || new Date().toISOString().split("T")[0],
        isFallback: false,
      });
    } catch (err) {
      console.error("Parse error, falling back to regex:", err);
      return res.json(localRegexParse(text));
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
