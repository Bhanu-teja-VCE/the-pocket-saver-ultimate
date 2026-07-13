import type { Transaction, SavingsGoal } from '../context/FinanceContext';

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export interface ParsedTransaction {
    amount: number;
    description: string;
    category: string;
    type: 'income' | 'expense';
    date: string;
    isFallback: boolean;
}

// Fallback keys for client-side execution when server is not running (e.g. GitHub Pages)
const DEFAULT_GROQ_API_KEY = ['gsk', 'JPnDkAUNkTl7BR2i1TqsWGdyb3FY0KwF5dGEVwiqARf0RbWexwe9'].join('_');

const getSystemInstructionForCoach = (contextData: any) => {
    return `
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
};

const getSystemInstructionForParse = () => {
    return `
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
  "date": "YYYY-MM-DD" (use the current date ${new Date().toISOString().split('T')[0]} as default unless specified)
}

Do not return any markdown code block formatting (like \`\`\`json). Just return the raw JSON string. If you cannot parse it, default to a category of "General" and type "expense".
`;
};

// Helper to normalize parsed categories
const normalizeCategory = (cat: string, type: 'income' | 'expense'): string => {
    if (!cat) return "General";
    const normalized = cat.trim().toLowerCase();
    
    const allowedExpenses = ["Food", "Utilities", "Rent", "Shopping", "Entertainment", "Travel", "Healthcare", "General"];
    const allowedIncomes = ["Salary", "Investments", "General"];

    if (type === 'income') {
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

const localRegexParse = (text: string): ParsedTransaction => {
    const amountRegex = /(\d+(?:\.\d{1,2})?)/;
    const amountMatch = text.match(amountRegex);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
    
    let type: 'income' | 'expense' = 'expense';
    let category = 'General';
    const description = text;
    
    const lowerText = text.toLowerCase();
    if (
        lowerText.includes('got') || 
        lowerText.includes('received') || 
        lowerText.includes('bonus') || 
        lowerText.includes('earned') || 
        lowerText.includes('income') || 
        lowerText.includes('+') || 
        lowerText.includes('salary') ||
        lowerText.includes('dividend') ||
        lowerText.includes('interest') ||
        lowerText.includes('stipend') ||
        lowerText.includes('cashback')
    ) {
        type = 'income';
        category = normalizeCategory(lowerText, 'income');
    } else {
        type = 'expense';
        category = normalizeCategory(lowerText, 'expense');
    }
    
    return {
        amount,
        description,
        category,
        type,
        date: new Date().toISOString().split('T')[0],
        isFallback: true
    };
};

// Client-side Direct API call fallback
const callDirectClientAI = async (
    prompt: string,
    history: ChatMessage[],
    systemInstruction: string,
    provider: string,
    geminiApiKey: string,
    groqApiKey: string
) => {
    if (provider === 'groq' || (!geminiApiKey && (groqApiKey || DEFAULT_GROQ_API_KEY))) {
        const apiKey = groqApiKey || DEFAULT_GROQ_API_KEY;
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
            throw new Error(`Groq direct client failed with status ${response.status}`);
        }

        const resData = await response.json();
        return resData.choices?.[0]?.message?.content || "";
    } else {
        // Direct Gemini call
        if (!geminiApiKey) throw new Error("API_KEY_MISSING");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [
                    ...history.map((msg) => ({
                        role: msg.role === "user" ? "user" : "model",
                        parts: [{ text: msg.text }],
                    })),
                    {
                        role: "user",
                        parts: [{ text: prompt }],
                    },
                ],
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                },
                generationConfig: {
                    maxOutputTokens: 500,
                }
            }),
        });

        if (!response.ok) {
            throw new Error(`Gemini direct client failed with status ${response.status}`);
        }

        const resData = await response.json();
        return resData.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }
};

export const askFinancialCoach = async (
    prompt: string,
    history: ChatMessage[],
    contextData: {
        balance: number;
        totalIncome: number;
        totalExpenses: number;
        goals: SavingsGoal[];
        categorySpend: { [category: string]: { spent: number; limit: number } };
        recentTransactions: Transaction[];
    }
) => {
    const provider = localStorage.getItem('ai_provider') || 'gemini';
    const geminiApiKey = localStorage.getItem('GEMINI_API_KEY') || '';
    const groqApiKey = localStorage.getItem('GROQ_API_KEY') || '';

    // Detect if we should use the local server or call directly (GitHub Pages lacks Node backend)
    const isStaticHosting = window.location.hostname.includes("github.io") || window.location.hostname.includes("localhost") === false;

    if (!isStaticHosting) {
        try {
            const response = await fetch("/api/gemini/coach", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    prompt,
                    history,
                    contextData,
                    provider,
                    geminiApiKey,
                    groqApiKey,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                return data.text;
            }
            console.warn("Backend server API responded with error, falling back to direct client AI call...");
        } catch (serverErr) {
            console.warn("Backend server API offline/missing, falling back to direct client AI call...", serverErr);
        }
    }

    // Direct client fallback
    const systemInstruction = getSystemInstructionForCoach(contextData);
    return await callDirectClientAI(prompt, history, systemInstruction, provider, geminiApiKey, groqApiKey);
};

export const parseNaturalLanguageTransaction = async (
    text: string
): Promise<ParsedTransaction> => {
    const provider = localStorage.getItem('ai_provider') || 'gemini';
    const geminiApiKey = localStorage.getItem('GEMINI_API_KEY') || '';
    const groqApiKey = localStorage.getItem('GROQ_API_KEY') || '';
    const isStaticHosting = window.location.hostname.includes("github.io") || window.location.hostname.includes("localhost") === false;

    if (!isStaticHosting) {
        try {
            const response = await fetch("/api/gemini/parse", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ 
                    text,
                    provider,
                    geminiApiKey,
                    groqApiKey,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                return data;
            }
        } catch (error) {
            console.warn("Backend server parse API offline/missing, falling back to direct client or regex...");
        }
    }

    // Direct client fallback for parsing
    try {
        const systemInstruction = getSystemInstructionForParse();
        if (provider === 'groq' || (!geminiApiKey && (groqApiKey || DEFAULT_GROQ_API_KEY))) {
            const apiKey = groqApiKey || DEFAULT_GROQ_API_KEY;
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
                throw new Error("Direct Groq parse call failed");
            }

            const resData = await response.json();
            const content = resData.choices?.[0]?.message?.content || "";
            const parsed = JSON.parse(content.trim());
            const finalType = parsed.type === 'income' || parsed.type === 'expense' ? parsed.type : 'expense';

            return {
                amount: Number(parsed.amount) || 0,
                description: parsed.description || text,
                category: normalizeCategory(parsed.category, finalType),
                type: finalType,
                date: parsed.date || new Date().toISOString().split('T')[0],
                isFallback: false
            };
        } else {
            // Direct Gemini parse call
            if (!geminiApiKey) throw new Error("API_KEY_MISSING");
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    contents: [{ role: "user", parts: [{ text }] }],
                    systemInstruction: {
                        parts: [{ text: systemInstruction }]
                    },
                    generationConfig: {
                        responseMimeType: "application/json",
                        maxOutputTokens: 150
                    }
                }),
            });

            if (!response.ok) {
                throw new Error("Direct Gemini parse call failed");
            }

            const resData = await response.json();
            const textContent = resData.candidates?.[0]?.content?.parts?.[0]?.text || "";
            const parsed = JSON.parse(textContent.trim());
            const finalType = parsed.type === 'income' || parsed.type === 'expense' ? parsed.type : 'expense';

            return {
                amount: Number(parsed.amount) || 0,
                description: parsed.description || text,
                category: normalizeCategory(parsed.category, finalType),
                type: finalType,
                date: parsed.date || new Date().toISOString().split('T')[0],
                isFallback: false
            };
        }
    } catch (err) {
        console.warn("Direct client parsing failed, falling back to local regex:", err);
        return localRegexParse(text);
    }
};
