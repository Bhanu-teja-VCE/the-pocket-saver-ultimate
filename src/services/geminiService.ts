import type { Transaction, SavingsGoal } from '../context/FinanceContext';

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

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

    // Call the server-side API route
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

    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (errData.error === "API_KEY_MISSING") {
            throw new Error("API_KEY_MISSING");
        }
        throw new Error(errData.error || "Failed to fetch AI Coach response");
    }

    const data = await response.json();
    return data.text;
};

export interface ParsedTransaction {
    amount: number;
    description: string;
    category: string;
    type: 'income' | 'expense';
    date: string;
    isFallback: boolean;
}

export const parseNaturalLanguageTransaction = async (
    text: string
): Promise<ParsedTransaction> => {
    try {
        const provider = localStorage.getItem('ai_provider') || 'gemini';
        const geminiApiKey = localStorage.getItem('GEMINI_API_KEY') || '';
        const groqApiKey = localStorage.getItem('GROQ_API_KEY') || '';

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

        if (!response.ok) {
            throw new Error("Failed to parse transaction via server");
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to parse with AI server, using client regex fallback:", error);
        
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

        // Client-side local regex fallback in case of connection/server errors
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
    }
};
