import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    ArrowRight, Play, Sparkles, Mic, Plus, 
    ChevronDown, Star, CheckCircle2, 
    Heart, ArrowUpRight, Bot, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { 
    CoffeeBuddy, PizzaPal, BookBuddy, BusBuddy, 
    SavingsCoin, GraduationStar, BackpackBuddy,
    EntertainmentBuddy, FoodBuddy, WalletBuddy,
    PiggyBankBuddy, PhoneBuddy
} from '../components/Mascots';

// Hand-drawn-style curved arrows using simple motion path SVGs
function CurvedArrow({ className, rotate = 0, flip = false }: { className?: string; rotate?: number; flip?: boolean }) {
    return (
        <motion.div
            className={`pointer-events-none select-none ${className}`}
            style={{ rotate }}
            animate={{ 
                y: [0, -6, 0],
                rotate: [rotate, rotate + 2, rotate - 2, rotate]
            }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
        >
            <svg viewBox="0 0 50 50" fill="none" className="w-12 h-12 opacity-25 text-emerald-500" xmlns="http://www.w3.org/2000/svg">
                <path
                    d={flip 
                        ? "M10 40 Q 25 35 35 15 M 25 15 L 35 15 L 33 25" 
                        : "M40 40 Q 25 35 15 15 M 25 15 L 15 15 L 17 25"
                    }
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </motion.div>
    );
}

// Generate random low-opacity background sparkles, dots, pluses
const BACKGROUND_PARTICLES = Array.from({ length: 42 }).map((_, i) => {
    const symbols = ['⭐', '•', '+', '○', '✦', '✨', '•'];
    const symbol = symbols[i % symbols.length];
    
    return {
        id: i,
        symbol,
        top: `${Math.random() * 95}%`,
        left: `${Math.random() * 95}%`,
        size: symbol === '•' ? (Math.random() > 0.5 ? 4 : 8) : 10 + Math.random() * 12,
        opacity: symbol === '•' ? 0.15 + Math.random() * 0.15 : 0.08 + Math.random() * 0.1,
        duration: 10 + Math.random() * 15,
        delay: Math.random() * -12,
        y: [0, (Math.random() > 0.5 ? 1 : -1) * (15 + Math.random() * 20), 0],
        x: [0, (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 15), 0],
    };
});

export const MASCOT_CAMPUS_CREW = [
    {
        id: "CoffeeBuddy",
        name: "Coffee Buddy",
        icon: CoffeeBuddy,
        stat: "☕ ₹250 spent this week",
        role: "The Caffeine Coordinator",
        desc: "Tracks your daily brew spending. Gently reminds you that switching one cafe latte for a homebrew can pay off your study notebooks!",
        tip: "Switching to homebrew twice a week saves ₹1,000 every single month! That is enough for a concert ticket.",
        bg: "bg-amber-50/70 hover:bg-amber-100 border-amber-100",
        accent: "text-amber-850",
    },
    {
        id: "PizzaPal",
        name: "Pizza Pal",
        icon: PizzaPal,
        stat: "🍕 3 orders 👀",
        role: "Midnight Craving Monitor",
        desc: "Keeps an eye on your late-night food deliveries. Warns you when those service fees start adding up to major textbook costs.",
        tip: "Midnight snack cravings are real! Try pooling group orders with friends to split delivery fees and save ₹150 per order.",
        bg: "bg-yellow-50/75 hover:bg-yellow-100 border-yellow-150",
        accent: "text-yellow-900",
    },
    {
        id: "BookBuddy",
        name: "Book Buddy",
        icon: BookBuddy,
        stat: "📚 ₹800 invested",
        role: "The Textbook Strategist",
        desc: "Dedicated to your study savings. Helps you find opportunities for book rentals, second-hand discounts, and study reserves.",
        tip: "Check the student library or digital reserves first! Renting instead of buying saves an average of ₹1,200 per semester.",
        bg: "bg-blue-50/70 hover:bg-blue-100 border-blue-100",
        accent: "text-blue-800",
    },
    {
        id: "BusBuddy",
        name: "Bus Buddy",
        icon: BusBuddy,
        stat: "🚌 ₹180 spent",
        role: "The Transit Companion",
        desc: "Tracks campus shuttles, metro rides, and shared cabs. Encourages walking or shuttle coordination to optimize your transport fare.",
        tip: "Using the official campus shuttle line is 100% free! Switch just two shared cab rides a week to keep ₹360 in your pocket.",
        bg: "bg-amber-50/70 hover:bg-amber-100 border-amber-200",
        accent: "text-amber-700",
    },
    {
        id: "SavingsCoin",
        name: "Savings Coin",
        icon: SavingsCoin,
        stat: "💰 ₹1,500 saved",
        role: "The General Wealth Advisor",
        desc: "Spins happily whenever you hit your daily savings milestone. Teaches you the basics of compounding student mutual funds.",
        tip: "Saving ₹50 a day yields over ₹18,000 in a year! Start small; the habit is far more important than the amount.",
        bg: "bg-yellow-50/70 hover:bg-yellow-100 border-yellow-200",
        accent: "text-yellow-850",
    },
    {
        id: "GraduationStar",
        name: "Graduation Star",
        icon: GraduationStar,
        stat: "🎓 Goals on track",
        role: "The Academic Dreamweaver",
        desc: "Keeps your ultimate goal in clear focus. Encourages keeping aside funds for graduation caps, resume packages, and professional suits.",
        tip: "Set up a micro-goal named 'Graduation Suit' with just ₹200 a month to graduate stress-free and looking sharp!",
        bg: "bg-purple-50/70 hover:bg-purple-100 border-purple-100",
        accent: "text-purple-900",
    },
    {
        id: "BackpackBuddy",
        name: "Backpack Buddy",
        icon: BackpackBuddy,
        stat: "🎒 College trip ready!",
        role: "The Weekend Planner",
        desc: "Allocates your budget for weekend hikes, college festivals, and trips. Makes sure you have a blast without zeroing out your savings.",
        tip: "Always check for student ID discounts on travel tickets! It instantly shaves 15% off standard train and bus fares.",
        bg: "bg-emerald-50/70 hover:bg-emerald-100 border-emerald-100",
        accent: "text-emerald-800",
    },
    {
        id: "EntertainmentBuddy",
        name: "Entertainment Buddy",
        icon: EntertainmentBuddy,
        stat: "🎧 ₹450 spent",
        role: "The Rhythm Controller",
        desc: "Tracks movies, concert passes, and digital subscriptions. Suggests sharing family accounts to keep premium access cheap.",
        tip: "Share a student premium family subscription package with 4 roommates to cut your subscription bill from ₹120 to ₹30 a month!",
        bg: "bg-purple-50/60 hover:bg-purple-100 border-purple-200",
        accent: "text-purple-700",
    },
    {
        id: "FoodBuddy",
        name: "Food Buddy",
        icon: FoodBuddy,
        stat: "🍔 ₹350 spent",
        role: "The Dining Hall Diplomat",
        desc: "Coordinates campus meal plans, grocery shopping, and canteen lunches. Ensures you stay nourished while maintaining standard budgets.",
        tip: "Buy staples like oats and rice in bulk at local grocery stores rather than the quick campus mart to save up to 40%!",
        bg: "bg-orange-50/70 hover:bg-orange-100 border-orange-100",
        accent: "text-orange-800",
    },
    {
        id: "WalletBuddy",
        name: "Wallet Buddy",
        icon: WalletBuddy,
        stat: "💳 Balance looking good!",
        role: "The Chief Officer",
        desc: "Coordinates all accounts, transaction logs, and security controls. Your master finance supervisor who ties everything together.",
        tip: "Check your balance weekly using our Smart Dashboard to build solid awareness and stop passive budget leaks.",
        bg: "bg-teal-50/70 hover:bg-teal-100 border-teal-100",
        accent: "text-teal-800",
    }
];

export function Home() {
    const { setTheme } = useTheme();
    const { user } = useAuth();

    // Selected mascot state for the interactive campus crew module
    const [selectedMascot, setSelectedMascot] = useState("CoffeeBuddy");
    const [useFallback, setUseFallback] = useState(false);

    // Revert landing page to bright light-mode style instantly on mount
    useEffect(() => {
        setTheme('light');
    }, [setTheme]);

    // State for interactive voice simulation
    const [isListening, setIsListening] = useState(false);
    const [voiceText, setVoiceText] = useState("Click to say something...");
    const [voiceSuccess, setVoiceSuccess] = useState(false);

    const handleVoiceSimulation = () => {
        if (isListening) return;
        setIsListening(true);
        setVoiceSuccess(false);
        setVoiceText("Listening closely... 🎙️");
        
        setTimeout(() => {
            setVoiceText('"Spent ₹180 on dinner 🍕"');
        }, 1200);

        setTimeout(() => {
            setIsListening(false);
            setVoiceSuccess(true);
        }, 2500);
    };

    // State for interactive savings goal simulation
    const [savedAmount, setSavedAmount] = useState(41000);
    const targetAmount = 50000;
    const progressPercent = Math.round((savedAmount / targetAmount) * 100);

    const handleAddSavingsSim = () => {
        if (savedAmount >= targetAmount) {
            setSavedAmount(41000); // Reset
            return;
        }
        setSavedAmount(prev => Math.min(prev + 1500, targetAmount));
    };

    // State for interactive AI Quick-Add simulation
    const [simInput, setSimInput] = useState("");
    const [simList, setSimList] = useState([
        { id: 1, text: "I bought a burger for ₹120", category: "Food 🍔", amount: 120, type: "expense" },
        { id: 2, text: "Got a cash gift from grandpa ₹500", category: "Savings 💰", amount: 500, type: "income" }
    ]);
    const [simFeedback, setSimFeedback] = useState("");

    const handleSimQuickAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!simInput.trim()) return;

        const text = simInput.trim();
        setSimInput("");
        setSimFeedback("Pocket AI is categorizing... 🤔");

        setTimeout(() => {
            // Smart simple mock parser
            let amount = 150;
            const match = text.match(/\d+/);
            if (match) amount = parseInt(match[0]);

            let category = "Others 📦";
            let type: "expense" | "income" = "expense";

            const lower = text.toLowerCase();
            if (lower.includes("coffee") || lower.includes("starbucks") || lower.includes("drink")) {
                category = "Coffee ☕";
            } else if (lower.includes("pizza") || lower.includes("dinner") || lower.includes("burger") || lower.includes("food")) {
                category = "Food 🍔";
            } else if (lower.includes("book") || lower.includes("course") || lower.includes("study")) {
                category = "Books 📚";
            } else if (lower.includes("bus") || lower.includes("uber") || lower.includes("metro")) {
                category = "Transport 🚌";
            } else if (lower.includes("gift") || lower.includes("bonus") || lower.includes("salary")) {
                category = "Savings 💰";
                type = "income";
            }

            const newItem = {
                id: Date.now(),
                text,
                category,
                amount,
                type
            };

            setSimList(prev => [newItem, ...prev]);
            setSimFeedback(`Successfully added ${category} of ₹${amount}! 🎉`);
        }, 1000);
    };

    // State for interactive dashboard tab mockup
    const [activeMockTab, setActiveMockTab] = useState<'overview' | 'transactions' | 'budgets' | 'goals' | 'insights'>('overview');

    // FAQ state
    const [faqOpen, setFaqOpen] = useState<{ [key: number]: boolean }>({
        0: true,
        1: false,
        2: false,
        3: false
    });

    const toggleFaq = (index: number) => {
        setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
    };

    return (
        <div className="font-sans text-[#111827] bg-[#FAFAF8] overflow-hidden min-h-screen">
            {/* HERO SECTION WRAPPER with absolute edge-to-edge background */}
            <div className="relative w-full overflow-hidden bg-gradient-to-b from-[#e2f5ff] via-[#f0fdf4] to-[#FAFAF8]">
                {/* Edge-to-edge Background Video / Animation Layer / Image Layer */}
                <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0">
                    {!useFallback ? (
                        <div className="absolute inset-0 w-full h-full overflow-hidden select-none z-0">
                            {/* We load the gorgeous Mascot Universe Hero Background Image */}
                            <img
                                src="/hero-background.png"
                                alt="Mascot Universe Hero Background"
                                className="w-full h-full object-cover opacity-90 transition-opacity duration-700 pointer-events-auto"
                                referrerPolicy="no-referrer"
                                id="hero-bg-img"
                                onError={() => {
                                    // Try loading webp as an alternative before giving up
                                    const imgWebp = new Image();
                                    imgWebp.src = '/hero-background.webp';
                                    imgWebp.onload = () => {
                                        const mainImg = document.getElementById('hero-bg-img') as HTMLImageElement;
                                        if (mainImg) mainImg.src = '/hero-background.webp';
                                    };
                                    imgWebp.onerror = () => {
                                        // Try loading jpg as an alternative
                                        const imgJpg = new Image();
                                        imgJpg.src = '/hero-background.jpg';
                                        imgJpg.onload = () => {
                                            const mainImg = document.getElementById('hero-bg-img') as HTMLImageElement;
                                            if (mainImg) mainImg.src = '/hero-background.jpg';
                                        };
                                        imgJpg.onerror = () => {
                                            // Fall back to original SVGs if no file is present
                                            setUseFallback(true);
                                        };
                                    };
                                }}
                            />
                        </div>
                    ) : (
                        /* Beautiful Animated Mascot Cartoon Universe matching the attached video's 10-mascot layout exactly */
                        <div className="absolute inset-0 w-full h-full overflow-hidden select-none z-0">
                            {/* Floating Mascot 1: Coffee Buddy (Left column - Top) */}
                            <motion.div
                                className="absolute left-[4%] top-[12%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -12, 0],
                                    rotate: [-3, 3, -3],
                                }}
                                transition={{
                                    duration: 6,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-amber-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <CoffeeBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Coffee Buddy</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 2: Backpack Buddy (Left column - Upper Middle) */}
                            <motion.div
                                className="absolute left-[3%] top-[34%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, 10, 0],
                                    rotate: [2, -2, 2],
                                }}
                                transition={{
                                    duration: 5.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.3,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-emerald-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <BackpackBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Backpack Buddy</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 3: Savings Coin (Left column - Lower Middle) */}
                            <motion.div
                                className="absolute left-[5%] top-[56%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -10, 0],
                                    rotate: [-3, 3, -3],
                                }}
                                transition={{
                                    duration: 6.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.6,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-yellow-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <SavingsCoin className="w-14 h-14 animate-[spin_12s_linear_infinite]" />
                                    <span className="text-[9px] font-extrabold text-yellow-800 bg-yellow-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Savings Coin</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 4: Piggy Bank Buddy (Left column - Bottom) */}
                            <motion.div
                                className="absolute left-[4%] top-[78%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, 12, 0],
                                    rotate: [2, -4, 2],
                                }}
                                transition={{
                                    duration: 7,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.9,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-pink-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <PiggyBankBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-pink-700 bg-pink-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Piggy Bank</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 5: Pizza Pal (Right column - Top) */}
                            <motion.div
                                className="absolute right-[4%] top-[12%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -14, 0],
                                    rotate: [3, -3, 3],
                                }}
                                transition={{
                                    duration: 6.2,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.1,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-yellow-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <PizzaPal className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-yellow-900 bg-yellow-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Pizza Pal</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 6: Book Buddy (Right column - Upper Middle) */}
                            <motion.div
                                className="absolute right-[3%] top-[34%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, 8, 0],
                                    rotate: [-2, 2, -2],
                                }}
                                transition={{
                                    duration: 5.8,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.4,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-blue-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <BookBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Book Buddy</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 7: Entertainment Buddy (Right column - Lower Middle) */}
                            <motion.div
                                className="absolute right-[5%] top-[56%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -12, 0],
                                    rotate: [3, -3, 3],
                                }}
                                transition={{
                                    duration: 6.8,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.7,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-purple-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <EntertainmentBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-purple-800 bg-purple-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Entertainment</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 8: Bus Buddy (Right column - Bottom) */}
                            <motion.div
                                className="absolute right-[4%] top-[78%] hidden md:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, 10, 0],
                                    rotate: [-2, 4, -2],
                                }}
                                transition={{
                                    duration: 7.2,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 1.0,
                                }}
                            >
                                <div className="p-3 bg-white/90 backdrop-blur-sm border border-amber-100 rounded-3xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform duration-300">
                                    <BusBuddy className="w-14 h-14" />
                                    <span className="text-[9px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Bus Buddy</span>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 9: Phone Buddy (Bottom Center Left) */}
                            <motion.div
                                className="absolute left-[16%] bottom-[4%] hidden xl:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -8, 0],
                                    x: [0, 6, 0],
                                }}
                                transition={{
                                    duration: 6.4,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 1.2,
                                }}
                            >
                                <div className="p-2.5 bg-white/90 backdrop-blur-sm border border-emerald-100 rounded-2xl shadow-lg hover:shadow-2xl flex items-center gap-2 transform hover:scale-110 transition-transform duration-300">
                                    <PhoneBuddy className="w-10 h-10" />
                                    <div className="flex flex-col text-left">
                                        <span className="text-[8px] font-extrabold text-emerald-800 uppercase tracking-wider">Smart Track</span>
                                        <span className="text-[7px] text-gray-500 font-bold">Phone Buddy</span>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Floating Mascot 10: Graduation Star (Bottom Center Right) */}
                            <motion.div
                                className="absolute right-[16%] bottom-[4%] hidden xl:block opacity-90 pointer-events-auto z-10"
                                animate={{
                                    y: [0, -8, 0],
                                    x: [0, -6, 0],
                                }}
                                transition={{
                                    duration: 6.6,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 1.4,
                                }}
                            >
                                <div className="p-2.5 bg-white/90 backdrop-blur-sm border border-yellow-100 rounded-2xl shadow-lg hover:shadow-2xl flex items-center gap-2 transform hover:scale-110 transition-transform duration-300">
                                    <GraduationStar className="w-10 h-10" />
                                    <div className="flex flex-col text-left">
                                        <span className="text-[8px] font-extrabold text-yellow-800 uppercase tracking-wider">College Goal</span>
                                        <span className="text-[7px] text-gray-500 font-bold">Grad Star</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}

                    {/* Ambient overlay to blend with background and maintain superb contrast */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-[#FAFAF8]"></div>
                </div>

                {/* HERO SECTION */}
                <section className="relative px-4 pt-16 pb-12 md:pt-24 max-w-7xl mx-auto flex flex-col items-center text-center z-10">
                    
                    {/* Alive Background Sparkles, Dots & Pluses */}
                    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
                        {BACKGROUND_PARTICLES.map((p) => (
                            <motion.div
                                key={p.id}
                                className="absolute select-none pointer-events-none"
                                style={{
                                    top: p.top,
                                    left: p.left,
                                    fontSize: p.size,
                                    opacity: p.opacity * 0.5, // slightly lower opacity to avoid clashing with the gorgeous video
                                }}
                                animate={{
                                    y: p.y,
                                    x: p.x,
                                    rotate: [0, 360],
                                }}
                                transition={{
                                    duration: p.duration,
                                    delay: p.delay,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                            >
                                {p.symbol}
                            </motion.div>
                        ))}
                    </div>

                    {/* Hand-drawn curved arrows for organic directional flow */}
                    <CurvedArrow className="absolute top-28 left-6 md:left-20" rotate={-25} />
                    <CurvedArrow className="absolute top-36 right-6 md:right-24" rotate={15} flip />

                    {/* Main Hero Content */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-3xl space-y-6 relative z-10 flex flex-col items-center"
                    >
                        {/* Refined Student Community Badge (Non-bouncing, premium, matching the video/image) */}
                        <div className="inline-flex items-center gap-2 bg-emerald-100/70 text-emerald-800 font-extrabold text-xs px-4 py-2 rounded-full uppercase tracking-wider mb-2 shadow-sm border border-emerald-200/50 backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 text-emerald-600 fill-current" />
                            ✨ AI FINANCIAL BUDDY FOR STUDENTS
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold text-[#111827] tracking-tight leading-[1.1] font-display">
                            Save <span className="text-emerald-500">Smarter</span>. <br className="hidden sm:block" />
                            Spend Without Regret.
                        </h1>

                        <p className="text-base sm:text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed font-medium">
                            Pocket Saver is your AI-powered finance buddy that helps you track expenses, plan budgets, and achieve college savings goals without losing your mind.
                        </p>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                        <Link
                            to={user ? "/dashboard" : "/login"}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#10B981] hover:bg-[#10B981]/90 text-white font-bold rounded-2xl shadow-lg shadow-[#10B981]/25 transition-all text-base group"
                        >
                            Get Started Free
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <a
                            href="#features-demo"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white border-2 border-gray-200 hover:border-[#10B981]/40 text-[#111827] hover:text-[#10B981] font-bold rounded-2xl transition-all text-base"
                        >
                            <Play className="w-4 h-4 fill-current text-inherit" />
                            Watch Demo
                        </a>
                    </div>

                    {/* Small visual student community */}
                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-sm text-gray-500">
                        <div className="flex -space-x-2.5">
                            <img className="w-9 h-9 rounded-full border-2 border-[#FAFAF8]" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60" alt="Student" />
                            <img className="w-9 h-9 rounded-full border-2 border-[#FAFAF8]" src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=60" alt="Student" />
                            <img className="w-9 h-9 rounded-full border-2 border-[#FAFAF8]" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60" alt="Student" />
                            <img className="w-9 h-9 rounded-full border-2 border-[#FAFAF8]" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60" alt="Student" />
                        </div>
                        <span className="font-semibold text-gray-700">Join 50,000+ students already saving smarter!</span>
                    </div>
                </motion.div>

                {/* Hero Centerpiece - 3D Smiling Phone with Orbiting Buddies */}
                <div className="relative mt-16 mb-8 w-full max-w-lg mx-auto flex justify-center items-center h-[460px] z-10">
                    
                    {/* Orbiting / Floating Buddies surrounding the centerpiece phone */}
                    
                    {/* Left-top Floating: Coffee Buddy */}
                    <motion.div 
                        className="absolute -left-12 top-6 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <CoffeeBuddy className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">☕ ₹250 this week</span>
                        </div>
                    </motion.div>

                    {/* Right-top Floating: Book Buddy */}
                    <motion.div 
                        className="absolute -right-12 top-2 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [-8, 2, -8] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <BookBuddy className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">📚 ₹800 invested</span>
                        </div>
                    </motion.div>

                    {/* Left-bottom Floating: Bus Buddy */}
                    <motion.div 
                        className="absolute -left-16 bottom-10 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [5, -5, 5] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <BusBuddy className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">🚌 ₹180 spent</span>
                        </div>
                    </motion.div>

                    {/* Right-bottom Floating: Pizza Pal */}
                    <motion.div 
                        className="absolute -right-16 bottom-16 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [-4, 6, -4] }}
                        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <PizzaPal className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">🍕 3 orders 👀</span>
                        </div>
                    </motion.div>

                    {/* Left-center Floating: Savings Coin */}
                    <motion.div 
                        className="absolute -left-24 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [-10, 10, -10] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <SavingsCoin className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">💰 ₹1,500 saved</span>
                        </div>
                    </motion.div>

                    {/* Right-center Floating: Graduation Star */}
                    <motion.div 
                        className="absolute -right-24 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col items-center"
                        animate={{ y: [10, -10, 10] }}
                        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-md border border-emerald-100 flex flex-col items-center">
                            <GraduationStar className="w-14 h-14" />
                            <span className="text-[10px] font-black text-gray-600 mt-1 bg-emerald-50 px-2 py-0.5 rounded-full">🎓 Goals on track</span>
                        </div>
                    </motion.div>

                    {/* 3D-Style Smartphone Frame */}
                    <motion.div 
                        className="relative w-72 h-[440px] bg-gray-900 rounded-[44px] p-3.5 shadow-2xl border-4 border-gray-800 flex flex-col overflow-hidden"
                        style={{ transformStyle: "preserve-3d", perspective: 800 }}
                        whileHover={{ rotateY: -6, rotateX: 6, scale: 1.03 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        {/* Phone Notch/Dynamic Island */}
                        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-emerald-900/40 mr-12"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-900"></div>
                        </div>

                        {/* Screen Content Container */}
                        <div className="relative w-full h-full bg-gradient-to-b from-emerald-50 via-teal-50 to-white rounded-[32px] overflow-hidden flex flex-col p-4 text-left border border-white/50 shadow-inner select-none z-10">
                            {/* Top Bar Spacer for notch */}
                            <div className="h-4 flex justify-between items-center px-1 text-[9px] font-extrabold text-gray-500 mb-2">
                                <span>9:41 AM</span>
                                <div className="flex items-center gap-1">
                                    <span>📶</span>
                                    <span>🔋</span>
                                </div>
                            </div>

                            {/* Dashboard Header within Mock Phone */}
                            <div className="flex items-center justify-between border-b border-emerald-100 pb-2 mb-3 mt-1">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow">P</div>
                                    <div>
                                        <span className="text-[9px] text-gray-400 block font-bold">POCKET SAVER</span>
                                        <span className="text-[10px] font-extrabold text-gray-800">Bhanu's Wallet</span>
                                    </div>
                                </div>
                                <span className="text-emerald-600 bg-emerald-100 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">Active</span>
                            </div>

                            {/* Centerpiece Visual Alert Card: ₹530 Left / ₹420 Saved */}
                            <div className="bg-white border border-emerald-100/85 rounded-2xl p-3.5 shadow-sm space-y-2 text-center relative overflow-hidden flex flex-col items-center">
                                <div className="absolute top-1 right-2 opacity-10">
                                    <Sparkles className="w-10 h-10 text-emerald-500" />
                                </div>
                                
                                {/* Smiley Face Buddy inside */}
                                <motion.div 
                                    animate={{ scale: [1, 1.1, 1], rotate: [0, 4, -4, 0] }} 
                                    transition={{ repeat: Infinity, duration: 2.5 }}
                                    className="text-3xl"
                                >
                                    😊
                                </motion.div>
                                
                                <span className="text-[10px] bg-emerald-50 text-[#10B981] font-extrabold px-2 py-0.5 rounded-full border border-emerald-100 inline-block">
                                    ✨ ₹420 Saved Today!
                                </span>

                                <div>
                                    <h4 className="text-2xl font-black text-gray-900 tracking-tight">₹530 Left</h4>
                                    <p className="text-[9px] text-gray-400 font-bold mt-0.5">Budget looking good!</p>
                                </div>

                                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mt-1">
                                    <motion.div 
                                        className="bg-[#10B981] h-full" 
                                        initial={{ width: 0 }}
                                        animate={{ width: "74%" }}
                                        transition={{ delay: 0.5, duration: 1 }}
                                    />
                                </div>
                                <div className="flex justify-between w-full text-[8px] text-gray-400 font-bold">
                                    <span>Spent: ₹1,470</span>
                                    <span className="text-emerald-600">Saved: 74%</span>
                                </div>
                            </div>

                            {/* Micro mock Transactions */}
                            <div className="mt-3.5 space-y-2">
                                <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest block px-1">Today's logs</span>
                                
                                {/* Transaction 1 */}
                                <div className="bg-white/80 border border-emerald-50 rounded-xl p-2 flex items-center justify-between text-[10px] shadow-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm">🍕</span>
                                        <div>
                                            <span className="font-extrabold text-gray-800 block">Pizza Order</span>
                                            <span className="text-[8px] text-gray-400 font-semibold">1:15 PM • Pizza Pal</span>
                                        </div>
                                    </div>
                                    <span className="font-extrabold text-rose-500">-₹120</span>
                                </div>

                                {/* Transaction 2 */}
                                <div className="bg-white/80 border border-emerald-50 rounded-xl p-2 flex items-center justify-between text-[10px] shadow-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm">🚌</span>
                                        <div>
                                            <span className="font-extrabold text-gray-800 block">Campus Shuttle</span>
                                            <span className="text-[8px] text-gray-400 font-semibold">10:30 AM • Bus Buddy</span>
                                        </div>
                                    </div>
                                    <span className="font-extrabold text-rose-500">-₹45</span>
                                </div>
                            </div>

                            {/* Micro AI Coach Quote Bubble */}
                            <div className="mt-auto bg-emerald-500 text-white rounded-xl p-2 text-[9px] leading-tight font-semibold relative flex items-center gap-2 shadow-sm border border-emerald-600">
                                <span className="text-base flex-shrink-0 animate-bounce">😊</span>
                                <p>
                                    <strong>Wallet Buddy:</strong> "Nice! Switch that next coffee for homemade and we're golden."
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Seamless Wave Divider Transition from off-white (#FAFAF8) to white background */}
            <div className="w-full relative -mt-1 pointer-events-none select-none z-10 bg-[#FAFAF8]">
                <svg viewBox="0 0 1440 120" fill="none" className="w-full h-auto text-white fill-current" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0,32L80,48C160,64,320,96,480,96C640,96,800,64,960,53.3C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z" />
                </svg>
            </div>
            </div> {/* End of HERO SECTION WRAPPER with absolute edge-to-edge video background */}

            {/* INTERACTIVE CAMPUS MASCOT UNIVERSE SECTION */}
            <section className="bg-white py-16 px-4 border-b border-gray-100 relative">
                <div className="max-w-6xl mx-auto space-y-12">
                    
                    {/* Header Block */}
                    <div className="text-center max-w-2xl mx-auto space-y-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 bg-emerald-100/60 px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                            🎓 Meet the Pocket Crew
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-[#111827] tracking-tight leading-none font-display">
                            An Entire Campus of Little Finance Buddies
                        </h2>
                        <p className="text-sm md:text-base text-gray-500 leading-relaxed">
                            Click on any companion below to explore their student stats, campus superpower, and active coaching tips to help you save!
                        </p>
                    </div>

                    {/* Interactive Spotlight & Grid Container */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        
                        {/* LEFT Spotlight: Detail panel of selected Mascot */}
                        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-50/50 via-teal-50/20 to-white border border-emerald-100 rounded-3xl p-6 shadow-sm space-y-6 relative overflow-hidden flex flex-col items-center text-center">
                            {/* Decorative Sparkles */}
                            <div className="absolute top-4 right-4 opacity-15">
                                <Sparkles className="w-8 h-8 text-emerald-500" />
                            </div>

                            {(() => {
                                const current = MASCOT_CAMPUS_CREW.find(m => m.id === selectedMascot) || MASCOT_CAMPUS_CREW[0];
                                const ActiveIcon = current.icon;
                                return (
                                    <>
                                        {/* Large Mascot Rendering with wave/pulse effects */}
                                        <div className="relative p-6 bg-white rounded-3xl shadow-sm border border-emerald-50/80 flex items-center justify-center w-36 h-36">
                                            <div className="absolute inset-0 bg-emerald-100/20 rounded-3xl animate-ping opacity-75"></div>
                                            <ActiveIcon className="w-24 h-24 relative z-10" />
                                        </div>

                                        {/* Name & Role */}
                                        <div className="space-y-1">
                                            <span className="text-xs bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1 rounded-full border border-emerald-200">
                                                {current.stat}
                                            </span>
                                            <h3 className="text-2xl font-black text-gray-900 mt-2">{current.name}</h3>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{current.role}</p>
                                        </div>

                                        {/* Description */}
                                        <p className="text-xs text-gray-500 leading-relaxed px-2">
                                            {current.desc}
                                        </p>

                                        {/* AI Speech Bubble Quote */}
                                        <div className="w-full bg-white border border-emerald-100 p-4 rounded-2xl shadow-inner relative text-left space-y-1.5">
                                            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-emerald-100 rotate-45"></div>
                                            <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">
                                                <span>💡 ACTIVE COACHING TIP</span>
                                            </div>
                                            <p className="text-xs text-gray-600 font-medium leading-relaxed italic">
                                                "{current.tip}"
                                            </p>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>

                        {/* RIGHT Grid: 10 Mascot Selector Cards */}
                        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-3">
                            {MASCOT_CAMPUS_CREW.map((m) => {
                                const MascotIcon = m.icon;
                                const isSelected = m.id === selectedMascot;
                                return (
                                    <button
                                        key={m.id}
                                        onClick={() => setSelectedMascot(m.id)}
                                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-between min-h-[140px] shadow-sm cursor-pointer ${m.bg} ${
                                            isSelected 
                                                ? 'ring-4 ring-emerald-500/30 border-emerald-500 bg-white shadow-md' 
                                                : 'border-gray-100 bg-white hover:shadow'
                                        }`}
                                    >
                                        <MascotIcon className="w-12 h-12 animate-bounce-slow" />
                                        <div className="mt-2 text-center">
                                            <h4 className="text-[11px] font-black text-gray-900 truncate max-w-[90px]">{m.name}</h4>
                                            <p className="text-[9px] text-gray-400 font-bold mt-0.5 whitespace-nowrap">{m.stat.split(" ")[1] || m.stat}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                    </div>

                </div>
            </section>

            {/* TWO-COLUMN FEATURE SHOWCASE */}
            <section id="features-demo" className="px-4 py-16 bg-white border-t border-gray-100">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
                    
                    {/* LEFT COLUMN: Meet Coach, Voice Add, AI Quick-Add */}
                    <div className="lg:col-span-5 space-y-10">
                        <div className="space-y-4">
                            <h2 className="text-3xl font-extrabold text-[#111827] tracking-tight font-display">
                                Designed For <span className="text-[#10B981]">Student Life</span>
                            </h2>
                            <p className="text-gray-500 leading-relaxed">
                                Financial apps shouldn't feel like taxes. Meet the buddies that make saving actual fun.
                            </p>
                        </div>

                        {/* SECTION 1: MEET POCKET */}
                        <motion.div 
                            whileHover={{ y: -3 }}
                            className="bg-[#FAFAF8] border border-gray-100 rounded-3xl p-6 shadow-sm relative overflow-hidden"
                        >
                            <div className="absolute top-2 right-2 opacity-5">
                                <Bot className="w-32 h-32" />
                            </div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                Section 1: Meet Your AI Coach
                            </h3>
                            <div className="flex gap-5 items-start">
                                <div className="flex-shrink-0 text-center">
                                    <div className="w-16 h-16 bg-[#10B981]/10 rounded-2xl flex items-center justify-center border border-[#10B981]/25">
                                        <span className="text-3xl">😊</span>
                                    </div>
                                    <span className="block text-[11px] font-bold text-[#10B981] mt-1.5 bg-[#10B981]/10 px-2 py-0.5 rounded-full">AI Pocket</span>
                                </div>
                                <div className="space-y-3 flex-1">
                                    <div className="bg-white border border-gray-200/60 rounded-2xl rounded-tl-none p-4 shadow-sm relative">
                                        <p className="text-sm font-bold text-gray-800">Hi Bhanu! 👋</p>
                                        <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                                            You spent <span className="font-bold text-[#FB7185]">₹600 on coffee</span> this week ☕. Maybe switch one coffee for homemade?
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link 
                                            to="/coach" 
                                            className="px-4 py-2 bg-[#10B981] hover:bg-[#10B981]/90 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1"
                                        >
                                            <Bot className="w-3.5 h-3.5" />
                                            Chat with AI
                                        </Link>
                                        <button 
                                            onClick={() => alert("Pocket Coach tips change based on your real-time expense categories! Link a transaction below to try it.")}
                                            className="px-3 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-all"
                                        >
                                            Next Insight
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* SECTION 3: VOICE QUICK ADD */}
                        <div className="bg-[#FAFAF8] border border-gray-100 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Section 3: Voice Quick Add
                            </h3>
                            <div className="space-y-5">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-[#111827] text-base">Voice Add</h4>
                                        <p className="text-xs text-gray-500">Speak it. We'll track and categorize it.</p>
                                    </div>
                                    <span className="bg-[#60A5FA]/10 text-[#60A5FA] text-[10px] font-bold px-2 py-0.5 rounded-full">Super Fast</span>
                                </div>

                                <div className="flex items-center gap-4 bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm">
                                    <button 
                                        onClick={handleVoiceSimulation}
                                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                            isListening 
                                            ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/25' 
                                            : 'bg-[#60A5FA] text-white hover:bg-[#60A5FA]/90 hover:scale-105'
                                        }`}
                                    >
                                        <Mic className="w-5 h-5" />
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Simulated Mic Input</p>
                                        <p className={`text-sm font-bold truncate mt-0.5 ${isListening ? 'text-[#60A5FA]' : 'text-gray-700'}`}>
                                            {voiceText}
                                        </p>
                                    </div>
                                    {isListening && (
                                        <div className="flex items-center gap-1.5 h-6">
                                            <span className="w-1.5 h-3 bg-[#60A5FA] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                                            <span className="w-1.5 h-5 bg-[#60A5FA] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                                            <span className="w-1.5 h-3 bg-[#60A5FA] rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></span>
                                        </div>
                                    )}
                                </div>

                                <AnimatePresence>
                                    {voiceSuccess && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-center gap-2"
                                        >
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                            <span>
                                                Added <strong>₹180 expense</strong> to <strong>Food 🍕</strong> successfully!
                                            </span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* AI QUICK ADD SIMULATOR */}
                        <div className="bg-[#FAFAF8] border border-gray-100 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                Live AI Input Test Drive
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <SavingsCoin className="w-12 h-12 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-sm text-gray-800">AI Quick-Add</h4>
                                        <p className="text-xs text-gray-500">Just type or tell us in plain text, and AI will do the math.</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSimQuickAdd} className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="Try typing: 'spent ₹250 on a book'..." 
                                        value={simInput}
                                        onChange={(e) => setSimInput(e.target.value)}
                                        className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981] text-gray-800"
                                    />
                                    <button 
                                        type="submit"
                                        className="bg-[#10B981] hover:bg-[#10B981]/90 text-white font-bold px-4 rounded-xl text-sm transition-all shadow-sm"
                                    >
                                        Add ↗
                                    </button>
                                </form>

                                {simFeedback && (
                                    <p className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg p-2 animate-pulse">
                                        {simFeedback}
                                    </p>
                                )}

                                <div className="bg-white border border-gray-200/60 rounded-2xl p-4 space-y-3 shadow-sm">
                                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sandbox Transaction List</span>
                                        <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-bold">Interactive</span>
                                    </div>
                                    <div className="space-y-2 max-h-32 overflow-y-auto">
                                        {simList.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center text-xs p-1.5 rounded bg-[#FAFAF8] border border-gray-100">
                                                <div className="min-w-0">
                                                    <p className="font-bold text-gray-700 truncate">{item.text}</p>
                                                    <span className="text-[9px] bg-gray-200 text-gray-600 px-1 py-0.2 rounded font-semibold">{item.category}</span>
                                                </div>
                                                <span className={`font-bold ml-2 ${item.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                    {item.type === 'income' ? '+' : '-'}₹{item.amount}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: Mock Dashboard, AI Insights, Budget Planner, Savings Goals, Notifications */}
                    <div className="lg:col-span-7 space-y-10">
                        
                        {/* SECTION 2: SMART DASHBOARD MOCKUP */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-md space-y-5 relative">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                                <span>Section 2: Interactive Smart Dashboard Mockup</span>
                                <span className="text-[#10B981] font-bold bg-[#10B981]/10 px-2 py-0.5 rounded text-[10px]">Real UI Concept</span>
                            </h3>

                            {/* Outer Container mimicking our app mockup */}
                            <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm grid grid-cols-12 text-xs bg-[#FAFAF8]">
                                
                                {/* Side tab navigation */}
                                <div className="col-span-3 border-r border-gray-200/60 p-2.5 bg-white space-y-1">
                                    <div className="font-bold text-[10px] text-gray-400 uppercase tracking-wider px-2 py-1.5">Menus</div>
                                    {[
                                        { id: 'overview', name: 'Dashboard' },
                                        { id: 'transactions', name: 'Transactions' },
                                        { id: 'budgets', name: 'Budgets' },
                                        { id: 'goals', name: 'Goals' },
                                        { id: 'insights', name: 'AI Insights' }
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveMockTab(tab.id as 'overview' | 'transactions' | 'budgets' | 'goals' | 'insights')}
                                            className={`w-full text-left px-2 py-1.5 rounded-lg font-bold transition-all ${
                                                activeMockTab === tab.id
                                                    ? 'bg-[#10B981] text-white'
                                                    : 'text-gray-500 hover:bg-gray-100'
                                            }`}
                                        >
                                            {tab.name}
                                        </button>
                                    ))}
                                </div>

                                {/* Active Tab Panel details */}
                                <div className="col-span-9 p-4 space-y-4 min-h-[220px]">
                                    {activeMockTab === 'overview' && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="bg-white p-3 border border-gray-200/80 rounded-xl">
                                                    <span className="text-[10px] text-gray-400 block">Total Balance</span>
                                                    <p className="text-base font-bold text-gray-800">₹12,450.00</p>
                                                    <span className="text-[9px] text-emerald-600 font-semibold flex items-center gap-0.5">
                                                        <ArrowUpRight className="w-2.5 h-2.5" /> +2.5% from last month
                                                    </span>
                                                </div>
                                                <div className="bg-white p-3 border border-gray-200/80 rounded-xl">
                                                    <span className="text-[10px] text-gray-400 block">Expenses</span>
                                                    <p className="text-base font-bold text-[#FB7185]">₹5,650.00</p>
                                                    <span className="text-[9px] text-rose-500 font-semibold flex items-center gap-0.5">
                                                        <ArrowUpRight className="w-2.5 h-2.5" /> +1.8% from last month
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Bar Chart Illustration */}
                                            <div className="bg-white p-3 border border-gray-200/80 rounded-xl space-y-2">
                                                <span className="text-[10px] text-gray-400 font-bold block">Weekly Spending</span>
                                                <div className="flex items-end justify-between h-16 pt-2">
                                                    {[
                                                        { label: 'W1', value: 'h-[60%]', color: 'bg-[#10B981]' },
                                                        { label: 'W2', value: 'h-[40%]', color: 'bg-[#60A5FA]' },
                                                        { label: 'W3', value: 'h-[85%]', color: 'bg-[#FBBF24]' },
                                                        { label: 'W4', value: 'h-[50%]', color: 'bg-[#10B981]' }
                                                    ].map((item, i) => (
                                                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                                            <div className="w-3/4 bg-gray-100 rounded-t-sm h-12 flex items-end">
                                                                <div className={`w-full ${item.value} ${item.color} rounded-t-sm transition-all duration-500`}></div>
                                                            </div>
                                                            <span className="text-[8px] text-gray-400 font-bold">{item.label}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeMockTab === 'transactions' && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2.5">
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-[#111827]">Recent Transactions</span>
                                                <span className="text-[10px] text-[#10B981] font-bold">2 today</span>
                                            </div>
                                            <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                                <div className="bg-white p-2 border border-gray-200/60 rounded-lg flex justify-between items-center">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-base">☕</span>
                                                        <div>
                                                            <p className="font-bold text-gray-800">Starbucks Coffee</p>
                                                            <span className="text-[9px] text-gray-400">Coffee Buddy</span>
                                                        </div>
                                                    </div>
                                                    <span className="font-bold text-rose-500">-₹180</span>
                                                </div>
                                                <div className="bg-white p-2 border border-gray-200/60 rounded-lg flex justify-between items-center">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-base">🍕</span>
                                                        <div>
                                                            <p className="font-bold text-gray-800">Late Night Pizza</p>
                                                            <span className="text-[9px] text-gray-400">Pizza Pal</span>
                                                        </div>
                                                    </div>
                                                    <span className="font-bold text-rose-500">-₹420</span>
                                                </div>
                                                <div className="bg-white p-2 border border-gray-200/60 rounded-lg flex justify-between items-center">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-base">📚</span>
                                                        <div>
                                                            <p className="font-bold text-gray-800">Course Materials</p>
                                                            <span className="text-[9px] text-gray-400">Book Buddy</span>
                                                        </div>
                                                    </div>
                                                    <span className="font-bold text-rose-500">-₹1,200</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeMockTab === 'budgets' && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                                            <span className="font-bold text-gray-800 block">Weekly Target Limits</span>
                                            <div className="space-y-2">
                                                <div>
                                                    <div className="flex justify-between text-[10px] mb-1">
                                                        <span className="font-semibold text-gray-600">🍔 Food Budget</span>
                                                        <span className="font-bold">₹320 / ₹500</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div className="bg-[#10B981] h-full" style={{ width: '64%' }}></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex justify-between text-[10px] mb-1">
                                                        <span className="font-semibold text-gray-600">🚌 Transit Bus</span>
                                                        <span className="font-bold">₹180 / ₹300</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div className="bg-[#60A5FA] h-full" style={{ width: '60%' }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeMockTab === 'goals' && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                                            <span className="font-bold text-gray-800 block font-display">Target Goals</span>
                                            <div className="bg-white p-3 border border-gray-200 rounded-xl space-y-2">
                                                <div className="flex justify-between text-[11px] font-bold">
                                                    <span>💻 MacBook Pro</span>
                                                    <span className="text-[#10B981]">₹41,000 / ₹50,000</span>
                                                </div>
                                                <div className="w-full h-2.5 bg-gray-150 rounded-full overflow-hidden">
                                                    <div className="bg-[#10B981] h-full rounded-full" style={{ width: '82%' }}></div>
                                                </div>
                                                <p className="text-[10px] text-gray-400">82% completed - Keep pushing! 🚀</p>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeMockTab === 'insights' && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2.5">
                                            <span className="font-bold text-gray-800 block">AI Pocket Insights</span>
                                            <div className="bg-white p-2.5 border-l-4 border-[#10B981] rounded-r-lg space-y-1 text-[11px]">
                                                <p className="font-bold text-gray-800 flex items-center gap-1">
                                                    <span className="text-[#10B981]">💡</span> Food Alert
                                                </p>
                                                <p className="text-gray-500">Your average weekend spend on fast food went up 20% this month. Try cooking on Saturdays!</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* SECTION 4: AI COACH INSIGHTS (BRAIN MASCOT) */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row gap-6 items-center">
                            <div className="flex-shrink-0 text-center space-y-2">
                                {/* SVG representation of a cute brain character */}
                                <motion.div
                                    animate={{ scale: [1, 1.05, 1], y: [0, -3, 0] }}
                                    transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
                                    className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center border-2 border-[#FB923C]/30"
                                >
                                    <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M50 25 C35 25, 25 35, 25 45 C25 55, 35 60, 40 60 C35 65, 40 75, 50 75 C60 75, 65 65, 60 60 C65 60, 75 55, 75 45 C75 35, 65 25, 50 25 Z" fill="#FFEDD5" stroke="#FB923C" strokeWidth="3" />
                                        <path d="M50 25 L50 75" stroke="#FB923C" strokeWidth="2.5" />
                                        <circle cx="40" cy="45" r="3.5" fill="#111827" />
                                        <circle cx="60" cy="45" r="3.5" fill="#111827" />
                                        <circle cx="34" cy="49" r="2.5" fill="#FB7185" opacity="0.7" />
                                        <circle cx="66" cy="49" r="2.5" fill="#FB7185" opacity="0.7" />
                                        <path d="M47 52 Q50 56 53 52" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                                        <line x1="42" y1="75" x2="38" y2="85" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
                                        <line x1="58" y1="75" x2="62" y2="85" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
                                    </svg>
                                </motion.div>
                                <span className="text-xs font-bold text-gray-500">Section 4: Brainy Insights</span>
                            </div>

                            <div className="space-y-4 flex-1">
                                <h4 className="font-extrabold text-gray-900 text-lg">Weekly AI Nudge Summary</h4>
                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center gap-3 bg-red-50 border border-red-100 p-2.5 rounded-xl text-red-800">
                                        <span className="text-sm">🍔</span>
                                        <span className="flex-1">Food expenses are <strong>30% higher</strong> than last week</span>
                                        <span className="font-bold">↑</span>
                                    </div>
                                    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-emerald-800">
                                        <span className="text-sm">💰</span>
                                        <span className="flex-1">You saved <strong>₹420</strong> this week. Great job! 🌟</span>
                                        <span className="font-bold">↑</span>
                                    </div>
                                    <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-100 p-2.5 rounded-xl text-yellow-800">
                                        <span className="text-sm">💡</span>
                                        <span className="flex-1">Try to limit weekend eating out to achieve targets</span>
                                        <span className="font-bold">→</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 5: BUDGET PLANNER (YELLOW CHIP MASCOT) */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Section 5: Student Budget Planner
                            </h3>

                            <div className="flex flex-col md:flex-row gap-6 items-center">
                                <div className="space-y-3 flex-1 w-full">
                                    {[
                                        { icon: "🍔", name: "Food Buddy", current: 320, limit: 500, color: "bg-[#10B981]", percent: "64%" },
                                        { icon: "🚌", name: "Bus Buddy", current: 180, limit: 300, color: "bg-[#60A5FA]", percent: "60%" },
                                        { icon: "🎮", name: "Gaming Pal", current: 120, limit: 400, color: "bg-[#FBBF24]", percent: "30%" },
                                        { icon: "📚", name: "Book Buddy", current: 250, limit: 600, color: "bg-[#C084FC]", percent: "41%" },
                                        { icon: "💰", name: "Savings Coin", current: 500, limit: 1000, color: "bg-[#EF4444]", percent: "50%" }
                                    ].map((cat, i) => (
                                        <div key={i} className="space-y-1">
                                            <div className="flex justify-between text-xs font-bold text-gray-700">
                                                <span className="flex items-center gap-1.5">
                                                    <span>{cat.icon}</span>
                                                    <span>{cat.name}</span>
                                                </span>
                                                <span>₹{cat.current} / ₹{cat.limit}</span>
                                            </div>
                                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden relative">
                                                <div className={`h-full rounded-full ${cat.color}`} style={{ width: cat.percent }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex-shrink-0 text-center space-y-2">
                                    {/* Cute yellow triangle chip mascot */}
                                    <motion.div
                                        animate={{ rotate: [-4, 4, -4] }}
                                        transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                                        className="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center border-2 border-yellow-300/40"
                                    >
                                        <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M50 18 L22 75 L78 75 Z" fill="#FEF08A" stroke="#EAB308" strokeWidth="3" />
                                            <circle cx="44" cy="54" r="4.5" fill="#111827" />
                                            <circle cx="56" cy="54" r="4.5" fill="#111827" />
                                            <circle cx="37" cy="58" r="2.5" fill="#FB7185" opacity="0.7" />
                                            <circle cx="63" cy="58" r="2.5" fill="#FB7185" opacity="0.7" />
                                            <path d="M47 62 Q50 67 53 62" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                                            <line x1="42" y1="75" x2="38" y2="85" stroke="#EAB308" strokeWidth="3.5" strokeLinecap="round" />
                                            <line x1="58" y1="75" x2="62" y2="85" stroke="#EAB308" strokeWidth="3.5" strokeLinecap="round" />
                                        </svg>
                                    </motion.div>
                                    <p className="text-[10px] font-bold text-gray-500">Nacho Buddy</p>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 6: SAVINGS GOAL (LAPTOP CHARACTER) */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Section 6: Savings Goal Sandbox
                            </h3>

                            <div className="flex flex-col md:flex-row gap-6 items-center">
                                <div className="flex-shrink-0 text-center space-y-1">
                                    <motion.div
                                        animate={{ scale: [1, 1.05, 1] }}
                                        transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
                                        className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center border-2 border-blue-200/50"
                                    >
                                        <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            {/* Screen */}
                                            <rect x="24" y="32" width="52" height="32" rx="4" fill="#93C5FD" stroke="#2563EB" strokeWidth="3" />
                                            <circle cx="43" cy="44" r="3.5" fill="#111827" />
                                            <circle cx="57" cy="44" r="3.5" fill="#111827" />
                                            <path d="M47 50 Q50 54 53 50" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                                            {/* Base */}
                                            <path d="M16 66 L84 66 C86 66, 86 70, 84 70 L16 70 C14 70, 14 66, 16 66 Z" fill="#3B82F6" stroke="#2563EB" strokeWidth="2.5" />
                                        </svg>
                                    </motion.div>
                                    <span className="text-[10px] font-bold text-gray-500">Laptop Goal Buddy</span>
                                </div>

                                <div className="space-y-4 flex-1 w-full">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h4 className="font-extrabold text-[#111827] text-base">New Laptop Goal</h4>
                                            <p className="text-xs text-gray-400">🏍 Motorcycle or MacBook - set any target!</p>
                                        </div>
                                        <button 
                                            onClick={handleAddSavingsSim}
                                            className="px-4.5 py-2 bg-[#10B981] hover:bg-[#10B981]/90 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1 hover:scale-105"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            {savedAmount >= targetAmount ? "Reset" : "Add ₹1,500"}
                                        </button>
                                    </div>

                                    <div className="bg-gray-50 border border-gray-150 rounded-2xl p-4.5 space-y-2">
                                        <div className="flex justify-between text-xs font-bold text-gray-700">
                                            <span>Trip/MacBook Target</span>
                                            <span>₹{savedAmount.toLocaleString()} / ₹{targetAmount.toLocaleString()}</span>
                                        </div>
                                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden relative">
                                            <motion.div 
                                                className="bg-[#10B981] h-full rounded-full"
                                                animate={{ width: `${progressPercent}%` }}
                                                transition={{ duration: 0.4 }}
                                            ></motion.div>
                                        </div>
                                        <div className="flex justify-between text-[11px] text-gray-400 font-bold">
                                            <span>{progressPercent}% completed</span>
                                            {savedAmount >= targetAmount ? (
                                                <span className="text-emerald-600 animate-bounce">Goal Achieved! 🏆</span>
                                            ) : (
                                                <span>₹{(targetAmount - savedAmount).toLocaleString()} left</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 7: SMART NOTIFICATIONS */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Section 7: Smart Notification Nudges
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                                <div className="space-y-3 md:col-span-8">
                                    <div className="bg-[#FAFAF8] border border-gray-100 rounded-2xl p-4 flex gap-3.5 shadow-sm hover:scale-[1.01] transition-transform">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                            <span className="text-lg">💰</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between items-center">
                                                <h4 className="font-bold text-xs text-gray-800">Great job! 🌟</h4>
                                                <span className="text-[10px] text-gray-400">Just now</span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                                You saved <span className="font-bold text-[#10B981]">₹420</span> this week by avoiding premium drinks.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="bg-[#FAFAF8] border border-gray-100 rounded-2xl p-4 flex gap-3.5 shadow-sm hover:scale-[1.01] transition-transform">
                                        <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
                                            <span className="text-lg">🍕</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between items-center">
                                                <h4 className="font-bold text-xs text-gray-800">Pizza Limit Warning</h4>
                                                <span className="text-[10px] text-gray-400">2h ago</span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                                You've already ordered twice this week. Maybe wait until Friday? 😄
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-4 text-center space-y-1">
                                    {/* Cute yellow bell character */}
                                    <motion.div
                                        animate={{ rotate: [-8, 8, -8] }}
                                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                                        className="w-20 h-20 bg-yellow-50 rounded-full flex items-center justify-center border-2 border-yellow-200/40 mx-auto"
                                    >
                                        <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M50 15 C45 15, 30 25, 30 55 L25 65 L75 65 L70 55 C70 25, 55 15, 50 15 Z" fill="#FEF08A" stroke="#EAB308" strokeWidth="3.5" />
                                            <circle cx="50" cy="72" r="7" fill="#EAB308" />
                                            <circle cx="44" cy="46" r="3.5" fill="#111827" />
                                            <circle cx="56" cy="46" r="3.5" fill="#111827" />
                                            <path d="M47 52 Q50 56 53 52" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                                        </svg>
                                    </motion.div>
                                    <span className="text-[10px] font-bold text-gray-500">Smart Bell Buddy</span>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* SECTION 8: STATISTICS BLOCK */}
            <section className="bg-[#111827] text-white py-16 px-4 border-y border-gray-800 relative">
                <div className="absolute inset-0 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
                <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center relative z-10">
                    <div className="space-y-1">
                        <motion.h3 
                            initial={{ scale: 0.8 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true }}
                            className="text-4xl md:text-5xl font-black text-[#10B981]"
                        >
                            ₹2,34,000+
                        </motion.h3>
                        <p className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Expenses Managed</p>
                    </div>
                    <div className="space-y-1">
                        <motion.h3 
                            initial={{ scale: 0.8 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true }}
                            className="text-4xl md:text-5xl font-black text-[#60A5FA]"
                        >
                            50,000+
                        </motion.h3>
                        <p className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Students Enrolled</p>
                    </div>
                    <div className="space-y-1">
                        <motion.h3 
                            initial={{ scale: 0.8 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true }}
                            className="text-4xl md:text-5xl font-black text-[#FBBF24]"
                        >
                            98%
                        </motion.h3>
                        <p className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Accuracy Score</p>
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center justify-center gap-1 text-[#FB7185]">
                            <span className="text-4xl md:text-5xl font-black">4.9</span>
                            <Star className="w-6 h-6 md:w-8 md:h-8 fill-current text-[#FB7185] flex-shrink-0" />
                        </div>
                        <p className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Rating of Students</p>
                    </div>
                </div>
            </section>

            {/* TESTIMONIALS SECTION */}
            <section className="px-4 py-20 bg-gradient-to-b from-white to-[#FAFAF8]">
                <div className="max-w-6xl mx-auto space-y-12">
                    <div className="text-center space-y-3">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 font-display">
                            Loved by Students <span className="text-[#10B981]">Everywhere</span> 💚
                        </h2>
                        <p className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
                            Don't listen to us. Listen to college students who finally found a finance app that speaks their language.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                quote: "Pocket Saver helped me save more in just one month than I used to in three! Coffee Buddy and Pizza Pal kept my spending strictly honest.",
                                name: "Ananya R.",
                                role: "Engineering Student",
                                img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
                            },
                            {
                                quote: "The AI tips are so relatable and actually help me spend better. Voice Quick-Add is an absolute game changer when walking out of stores.",
                                name: "Rohit S.",
                                role: "College Student",
                                img: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80"
                            },
                            {
                                quote: "Finally, a finance app that understands students! Simple limits, zero banking clutter, and cute custom mascot characters to cheer you up.",
                                name: "Meghana K.",
                                role: "University Student",
                                img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80"
                            }
                        ].map((test, idx) => (
                            <motion.div 
                                key={idx}
                                whileHover={{ y: -5 }}
                                className="bg-white p-6 border border-gray-150 rounded-3xl shadow-sm space-y-6 flex flex-col justify-between"
                            >
                                <p className="text-gray-600 text-sm leading-relaxed italic">
                                    "{test.quote}"
                                </p>
                                <div className="flex items-center gap-3">
                                    <img className="w-11 h-11 rounded-full object-cover border border-gray-200" src={test.img} alt={test.name} />
                                    <div>
                                        <h4 className="font-extrabold text-gray-800 text-sm">{test.name}</h4>
                                        <p className="text-xs text-gray-400">{test.role}</p>
                                    </div>
                                    <div className="ml-auto flex text-amber-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* RECENT BLOG CARDS */}
            <section className="px-4 py-16 bg-white border-t border-gray-100">
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
                        <div>
                            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 font-display">
                                Latest from Our Blog
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-400 mt-1">Smart advice to manage your pocket money better.</p>
                        </div>
                        <Link to="/blog" className="text-xs font-bold text-[#10B981] hover:underline flex items-center gap-1">
                            View all posts <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                badge: "Saving Tips",
                                title: "10 Easy Ways to Save Money as a Student",
                                desc: "Simple habits that can make a big difference in your pocket without sacrificing coffee.",
                                date: "May 12, 2025",
                                read: "5 min read",
                                img: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=500&auto=format&fit=crop&q=80"
                            },
                            {
                                badge: "Budgeting",
                                title: "How to Budget Your Month Like a Pro",
                                desc: "A step-by-step student guide to planning your expenses smartly without feeling broke.",
                                date: "May 8, 2025",
                                read: "6 min read",
                                img: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&auto=format&fit=crop&q=80"
                            },
                            {
                                badge: "Student Life",
                                title: "Best Student Discounts You Shouldn't Miss",
                                desc: "Save more on subscription plans, textbooks, dining out, and travel services today.",
                                date: "May 3, 2025",
                                read: "4 min read",
                                img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&auto=format&fit=crop&q=80"
                            }
                        ].map((post, idx) => (
                            <Link to="/blog" key={idx} className="group flex flex-col space-y-3.5">
                                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-gray-100 border border-gray-150 relative">
                                    <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" src={post.img} alt={post.title} />
                                    <span className="absolute top-3 left-3 bg-white text-[#111827] font-bold text-[10px] px-2.5 py-1 rounded-full shadow border border-gray-200">
                                        {post.badge}
                                    </span>
                                </div>
                                <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-extrabold text-sm sm:text-base text-gray-900 group-hover:text-[#10B981] transition-colors leading-snug">
                                            {post.title}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">
                                            {post.desc}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 text-[11px] text-gray-400 font-bold pt-2">
                                        <span>{post.date}</span>
                                        <span>•</span>
                                        <span>{post.read}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* CALL TO ACTION BLOCK (CTAS WITH WALLET MASCOT) */}
            <section className="px-4 py-16 bg-[#FAFAF8]">
                <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#111827] to-[#0B0F17] rounded-[36px] p-8 md:p-12 relative overflow-hidden text-center text-white border border-gray-800">
                    <div className="absolute inset-0 bg-[radial-gradient(#10B981_1.5px,transparent_1.5px)] [background-size:32px_32px] opacity-10"></div>
                    
                    {/* Cute floating coin buddies */}
                    <div className="absolute top-6 left-6 hidden md:block">
                        <SavingsCoin className="w-14 h-14" />
                    </div>
                    <div className="absolute bottom-6 right-6 hidden md:block">
                        <GraduationStar className="w-14 h-14" />
                    </div>

                    <div className="max-w-xl mx-auto space-y-6 relative z-10">
                        {/* Waving green wallet mascot */}
                        <motion.div
                            animate={{ y: [0, -6, 0] }}
                            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
                            className="w-24 h-24 bg-[#10B981]/10 rounded-full flex items-center justify-center border-2 border-[#10B981]/40 mx-auto"
                        >
                            <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="22" y="32" width="56" height="42" rx="12" fill="#10B981" stroke="#059669" strokeWidth="3" />
                                <path d="M52 32 C52 26, 70 26, 70 32" stroke="#059669" strokeWidth="3" />
                                <circle cx="40" cy="50" r="4.5" fill="#111827" />
                                <circle cx="60" cy="50" r="4.5" fill="#111827" />
                                <circle cx="34" cy="54" r="2.5" fill="#FB7185" opacity="0.8" />
                                <circle cx="66" cy="54" r="2.5" fill="#FB7185" opacity="0.8" />
                                <path d="M46 56 Q50 60 54 56" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M78 48 C85 45, 85 53, 78 50" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                        </motion.div>

                        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                            Ready to Take Control <br /> of Your Finances?
                        </h2>
                        <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
                            Join thousands of students who are saving smarter and budgeting effortlessly with Pocket Saver.
                        </p>

                        <div className="pt-2">
                            <Link
                                to={user ? "/dashboard" : "/login"}
                                className="inline-flex items-center gap-2 px-8 py-4 bg-[#10B981] hover:bg-[#10B981]/90 text-white font-bold rounded-2xl shadow-lg shadow-[#10B981]/25 transition-all text-base"
                            >
                                Get Started Free
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FREQUENTLY ASKED QUESTIONS */}
            <section className="px-4 py-20 bg-white border-t border-gray-100">
                <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    
                    {/* FAQ left description */}
                    <div className="lg:col-span-5 space-y-4">
                        <div className="inline-flex items-center gap-1 text-xs font-bold text-[#10B981] bg-[#10B981]/10 px-3 py-1 rounded-full uppercase">
                            <Heart className="w-3.5 h-3.5 fill-current text-[#10B981]" /> Help Center
                        </div>
                        <h2 className="text-3xl font-extrabold text-[#111827] tracking-tight font-display">
                            Frequently Asked <br /> Questions
                        </h2>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            Got queries? We've compiled quick answers to get you up and running with your friendly AI financial buddies!
                        </p>

                        <div className="pt-4 flex justify-center lg:justify-start">
                            <BackpackBuddy className="w-24 h-24" />
                        </div>
                    </div>

                    {/* FAQ right accordion */}
                    <div className="lg:col-span-7 space-y-3">
                        {[
                            {
                                q: "Is Pocket Saver free to use?",
                                a: "Yes, absolutely! The core tracking, smart budgets, personal savings goals, and regular insights are 100% free for students forever."
                            },
                            {
                                q: "How does the AI Coach work?",
                                a: "The AI Coach analyzes your expense logs locally, matches them against student life scenarios (like coffee habits, textbook spending, or bus rides), and suggests friendly optimizations. If you add your Gemini API Key in system settings, it unlocks fully customized natural language tips!"
                            },
                            {
                                q: "Can I use Pocket Saver on mobile?",
                                a: "Yes! Pocket Saver is fully responsive and optimized for mobile devices. You can save it as an app shortcut on your phone and log transactions on the go."
                            },
                            {
                                q: "Is my data safe and secure?",
                                a: "Your privacy is our priority. Since all transactions are stored securely in your own local browser storage (or synced securely to your private account), we never sell or share your data with anyone."
                            }
                        ].map((faq, i) => (
                            <div key={i} className="bg-[#FAFAF8] border border-gray-150 rounded-2xl overflow-hidden transition-all">
                                <button 
                                    onClick={() => toggleFaq(i)}
                                    className="w-full text-left px-5 py-4 font-bold text-sm flex justify-between items-center text-[#111827] hover:bg-gray-100/50 transition-colors"
                                >
                                    <span>{faq.q}</span>
                                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${faqOpen[i] ? 'rotate-180 text-[#10B981]' : ''}`} />
                                </button>
                                <AnimatePresence initial={false}>
                                    {faqOpen[i] && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                        >
                                            <div className="px-5 pb-5 pt-1 text-xs text-gray-500 leading-relaxed border-t border-gray-100 bg-white">
                                                {faq.a}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            {/* CUSTOM MASCOT-THEMED LANDING FOOTER */}
            <footer className="bg-white border-t border-gray-150 pt-16 pb-12 px-4 relative overflow-hidden">
                {/* Visual Mascot Ornaments in Footer Background */}
                <div className="absolute -bottom-8 -left-8 opacity-[0.08] pointer-events-none">
                    <CoffeeBuddy className="w-36 h-36" />
                </div>
                <div className="absolute -bottom-8 -right-8 opacity-[0.08] pointer-events-none">
                    <SavingsCoin className="w-36 h-36" />
                </div>

                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10 pb-12 border-b border-gray-150">
                    <div className="md:col-span-4 space-y-4">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="h-9 w-9 bg-[#10B981] rounded-xl flex items-center justify-center shadow-md">
                                <span className="text-white font-extrabold text-lg">P</span>
                            </div>
                            <span className="text-xl font-extrabold text-gray-900 tracking-tight font-display">Pocket Saver</span>
                        </Link>
                        <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
                            Save Smarter. Spend Without Regret. Pocket Saver is your friendly AI college budget companion keeping your wallet full.
                        </p>
                        <div className="flex gap-2 text-[10px] text-gray-500 font-bold items-center bg-[#FAFAF8] border border-gray-150 px-2.5 py-1.5 rounded-xl w-fit">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span>Mascots: Coffee • Pizza • Books • Bus</span>
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-3">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest">Product</h4>
                        <ul className="space-y-2 text-xs text-gray-400 font-bold">
                            <li><Link to="/dashboard" className="hover:text-[#10B981] transition-colors">Features</Link></li>
                            <li><Link to="/coach" className="hover:text-[#10B981] transition-colors">AI Coach 🤖</Link></li>
                            <li><Link to="/dashboard" className="hover:text-[#10B981] transition-colors">Live Demo</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-2 space-y-3">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest">Company</h4>
                        <ul className="space-y-2 text-xs text-gray-400 font-bold">
                            <li><Link to="/about" className="hover:text-[#10B981] transition-colors">About Us</Link></li>
                            <li><Link to="/blog" className="hover:text-[#10B981] transition-colors">Blog Postings</Link></li>
                            <li><Link to="/contact" className="hover:text-[#10B981] transition-colors">Get In Touch</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-4 space-y-3.5">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest">Get the App</h4>
                        <p className="text-xs text-gray-400">Mobile companion coming soon to your favorite app stores!</p>
                        <div className="flex flex-wrap gap-2.5">
                            {/* Mock App Store Badges styled beautifully */}
                            <div className="flex items-center gap-2 bg-black text-white px-3.5 py-1.5 rounded-xl border border-gray-800 cursor-pointer hover:bg-gray-950 transition-colors">
                                <span className="text-lg">🍎</span>
                                <div className="text-[9px] leading-tight font-bold text-left">
                                    <span className="block text-gray-400 font-normal">Download on</span>
                                    App Store
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-black text-white px-3.5 py-1.5 rounded-xl border border-gray-800 cursor-pointer hover:bg-gray-950 transition-colors">
                                <span className="text-lg">🤖</span>
                                <div className="text-[9px] leading-tight font-bold text-left">
                                    <span className="block text-gray-400 font-normal">Get it on</span>
                                    Google Play
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 font-bold gap-3">
                    <p>© 2026 Pocket Saver. All rights reserved. Built for students.</p>
                    <p className="flex items-center gap-1.5">
                        Made with <Heart className="w-3.5 h-3.5 fill-current text-rose-500 animate-pulse" /> for better student finances.
                    </p>
                </div>
            </footer>
        </div>
    );
}
