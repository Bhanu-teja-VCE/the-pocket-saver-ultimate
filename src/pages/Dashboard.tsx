import React, { useState, useEffect, useRef } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, cn } from '../utils';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import {
    LayoutDashboard,
    ArrowLeftRight,
    Sliders,
    Target,
    BarChart3,
    Bot,
    Settings,
    Plus,
    Trash2,
    Download,
    FileText,
    FileSpreadsheet,
    Sparkles,
    Bell,
    Sun,
    Moon,
    LogOut,
    ChevronDown,
    Send,
    AlertTriangle,
    TrendingUp,
    Shield,
    HelpCircle,
    ArrowUpRight,
    Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TransactionType } from '../context/FinanceContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { parseNaturalLanguageTransaction, askFinancialCoach, type ChatMessage } from '../services/geminiService';
import { 
    CoffeeBuddy, PizzaPal, BusBuddy, 
    SavingsCoin, GraduationStar, BackpackBuddy,
    EntertainmentBuddy, WalletBuddy,
    PiggyBankBuddy, PhoneBuddy
} from '../components/Mascots';

const COLORS = ['#10B981', '#FBBF24', '#EF4444', '#A78BFA', '#3B82F6', '#FB923C', '#6366F1'];

export function Dashboard() {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Read active tab from URL directly as the single source of truth (no state sync effects!)
    const activeTab = searchParams.get('tab') || 'overview';

    const handleTabChange = (tab: string) => {
        setSearchParams({ tab });
    };

    const {
        transactions, deleteTransaction, addTransaction,
        goals, addGoal, updateGoalProgress, deleteGoal,
        totalIncome, totalExpenses, balance,
        budgets, updateBudgetLimit
    } = useFinance();

    // Local states
    const [isAdding, setIsAdding] = useState(false);
    const [isAddingGoal, setIsAddingGoal] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    
    // AI Quick-Add states
    const [quickAddInput, setQuickAddInput] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    const [quickAddFeedback, setQuickAddFeedback] = useState('');
    const [feedbackType, setFeedbackType] = useState<'success' | 'info' | 'error'>('info');

    // Notification bell state
    const [notifications, setNotifications] = useState<string[]>([
        "Welcome to your newly designed Pocket Saver Dashboard!",
        "Check out your active AI Advisory Coach under the coach tab."
    ]);
    const [showNotifications, setShowNotifications] = useState(false);

    // Dynamic Streak state
    const [streak, setStreak] = useState<number>(() => {
        const saved = localStorage.getItem('savings_streak');
        return saved ? parseInt(saved, 10) : 5; // Default to 5 to make the prototype look gorgeous & active
    });

    const handleIncrementStreak = () => {
        const next = streak + 1;
        setStreak(next);
        localStorage.setItem('savings_streak', next.toString());
    };

    // Form inputs
    const [newTransaction, setNewTransaction] = useState({
        amount: '',
        description: '',
        category: 'General',
        type: 'expense' as TransactionType,
        date: new Date().toISOString().split('T')[0]
    });

    const [newGoal, setNewGoal] = useState({
        name: '',
        targetAmount: '',
        currentAmount: '0',
        color: '#10b981'
    });

    // AI Coach states inside tab
    const [coachMessages, setCoachMessages] = useState<ChatMessage[]>(() => {
        const saved = localStorage.getItem('coach_messages');
        return saved ? JSON.parse(saved) : [
            {
                role: 'model' as const,
                text: "Hello! I'm **PocketCoach AI**, your personal college finance companion. I've analyzed your cashflow, budgets, and savings goals. Ask me how to optimize your pocket money, avoid overspending, or split expenses!"
            }
        ];
    });
    const [coachInput, setCoachInput] = useState('');
    const [isCoachLoading, setIsCoachLoading] = useState(false);
    const [coachErrorMsg, setCoachErrorMsg] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    const [aiProvider, setAiProvider] = useState<string>(() => localStorage.getItem('ai_provider') || 'gemini');
    const [geminiKeyInput, setGeminiKeyInput] = useState<string>(() => localStorage.getItem('GEMINI_API_KEY') || '');
    const [groqKeyInput, setGroqKeyInput] = useState<string>(() => localStorage.getItem('GROQ_API_KEY') || '');

    useEffect(() => {
        if (activeTab === 'coach') {
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [coachMessages, isCoachLoading, activeTab]);

    useEffect(() => {
        localStorage.setItem('coach_messages', JSON.stringify(coachMessages));
    }, [coachMessages]);

    // Handle Quick-Add parser
    const handleQuickAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!quickAddInput.trim() || isParsing) return;

        const text = quickAddInput.trim();
        setQuickAddInput('');
        setQuickAddFeedback('Processing transaction...');
        setFeedbackType('info');
        setIsParsing(true);

        try {
            const parsed = await parseNaturalLanguageTransaction(text);
            
            if (parsed.amount <= 0) {
                setQuickAddFeedback('Could not extract a valid amount. Please specify a value (e.g. 500).');
                setFeedbackType('error');
                return;
            }

            addTransaction({
                amount: parsed.amount,
                description: parsed.description,
                category: parsed.category,
                type: parsed.type,
                date: parsed.date
            });

            handleIncrementStreak();

            if (parsed.isFallback) {
                setQuickAddFeedback(`Added: ₹${parsed.amount.toFixed(0)} ${parsed.type === 'income' ? 'Income' : 'Expense'} for "${parsed.description}". (Add API key in settings for AI category parsing!)`);
                setFeedbackType('info');
            } else {
                setQuickAddFeedback(`AI Added: ₹${parsed.amount.toFixed(0)} ${parsed.type === 'income' ? 'Income' : 'Expense'} (${parsed.category}) for "${parsed.description}".`);
                setFeedbackType('success');
            }
        } catch (error) {
            console.error(error);
            setQuickAddFeedback('Failed to parse. Please try the manual form.');
            setFeedbackType('error');
        } finally {
            setIsParsing(false);
            setTimeout(() => setQuickAddFeedback(''), 6000);
        }
    };

    // Handle normal Add Transaction
    const handleAddTransaction = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTransaction.amount || !newTransaction.description) return;

        addTransaction({
            amount: parseFloat(newTransaction.amount),
            description: newTransaction.description,
            category: newTransaction.category,
            type: newTransaction.type,
            date: newTransaction.date
        });

        handleIncrementStreak();

        setNewTransaction({
            amount: '',
            description: '',
            category: 'General',
            type: 'expense',
            date: new Date().toISOString().split('T')[0]
        });
        setIsAdding(false);
    };

    // Handle normal Add Goal
    const handleAddGoal = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newGoal.name || !newGoal.targetAmount) return;

        addGoal({
            name: newGoal.name,
            targetAmount: parseFloat(newGoal.targetAmount),
            currentAmount: parseFloat(newGoal.currentAmount),
            color: newGoal.color
        });

        setNewGoal({
            name: '',
            targetAmount: '',
            currentAmount: '0',
            color: '#10b981'
        });
        setIsAddingGoal(false);
    };

    // Export utilities
    const exportToCSV = () => {
        const headers = ['Description', 'Category', 'Date', 'Type', 'Amount'];
        const data = transactions.map(t => [
            t.description,
            t.category,
            formatDate(new Date(t.date)),
            t.type,
            t.amount
        ]);

        const csvContent = [
            headers.join(','),
            ...data.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        setShowExportMenu(false);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Pocket Saver Financial Report', 14, 22);
        doc.setFontSize(11);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

        const tableData = transactions.map(t => [
            t.description,
            t.category,
            formatDate(new Date(t.date)),
            t.type,
            formatCurrency(t.amount)
        ]);

        autoTable(doc, {
            head: [['Description', 'Category', 'Date', 'Type', 'Amount']],
            body: tableData,
            startY: 40,
        });

        doc.save(`finance_report_${new Date().toISOString().split('T')[0]}.pdf`);
        setShowExportMenu(false);
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(transactions.map(t => ({
            Description: t.description,
            Category: t.category,
            Date: formatDate(new Date(t.date)),
            Type: t.type,
            Amount: t.amount
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Transactions");
        XLSX.writeFile(wb, `finance_data_${new Date().toISOString().split('T')[0]}.xlsx`);
        setShowExportMenu(false);
    };

    // Chatbot function
    const handleCoachSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!coachInput.trim() || isCoachLoading) return;

        const userText = coachInput.trim();
        setCoachInput('');
        setCoachErrorMsg('');
        setIsCoachLoading(true);

        const updatedHistory: ChatMessage[] = [...coachMessages, { role: 'user' as const, text: userText }];
        setCoachMessages(updatedHistory);

        // Calculate Category spend contexts
        const categorySpend = Object.keys(budgets).reduce((acc, cat) => {
            const spent = transactions
                .filter(t => t.type === 'expense' && t.category === cat)
                .reduce((sum, t) => sum + t.amount, 0);
            acc[cat] = {
                spent,
                limit: budgets[cat]
            };
            return acc;
        }, {} as { [key: string]: { spent: number; limit: number } });

        const contextData = {
            balance,
            totalIncome,
            totalExpenses,
            goals,
            categorySpend,
            recentTransactions: transactions.slice(0, 20).map(t => ({
                id: t.id,
                description: t.description,
                amount: t.amount,
                category: t.category,
                type: t.type,
                date: t.date
            }))
        };

        try {
            const aiResponse = await askFinancialCoach(
                userText,
                coachMessages,
                contextData
            );
            setCoachMessages(prev => [...prev, { role: 'model', text: aiResponse }]);
        } catch (error) {
            const err = error as Error;
            console.error(err);
            if (err.message === 'API_KEY_MISSING') {
                const keyName = aiProvider === 'groq' ? 'Groq' : 'Gemini';
                setCoachErrorMsg(`${keyName} API Key is missing. Add it under the System Settings tab.`);
            } else {
                const keyName = aiProvider === 'groq' ? 'Groq' : 'Gemini';
                setCoachErrorMsg(`Failed to fetch a response. Please check your ${keyName} key or retry.`);
            }
            // Retain user text in input box
            setCoachInput(userText);
        } finally {
            setIsCoachLoading(false);
        }
    };

    // Calculate dynamic dashboard stats
    const todayStr = new Date().toISOString().split('T')[0];
    const todayExpenses = transactions
        .filter(t => t.type === 'expense' && t.date === todayStr)
        .reduce((sum, t) => sum + t.amount, 0);

    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    const thisMonthStartStr = thisMonthStart.toISOString().split('T')[0];
    const thisMonthExpenses = transactions
        .filter(t => t.type === 'expense' && t.date >= thisMonthStartStr)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalSavingsSum = goals.reduce((sum, g) => sum + g.currentAmount, 0);

    // Recharts Data
    const monthlyData = transactions.reduce((acc, t) => {
        const month = new Date(t.date).toLocaleString('default', { month: 'short' });
        const existing = acc.find(d => d.name === month);
        if (existing) {
            if (t.type === 'income') existing.income += t.amount;
            else existing.expense += t.amount;
        } else {
            acc.push({
                name: month,
                income: t.type === 'income' ? t.amount : 0,
                expense: t.type === 'expense' ? t.amount : 0
            });
        }
        return acc;
    }, [] as { name: string; income: number; expense: number; }[]).reverse();

    const expenseByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
            const existing = acc.find(d => d.name === t.category);
            if (existing) existing.value += t.amount;
            else acc.push({ name: t.category, value: t.amount });
            return acc;
        }, [] as { name: string; value: number; }[]);

    // Get total budget progress bar percentage
    const overallGoalsProgress = goals.length > 0 
        ? Math.min(100, (goals.reduce((acc, g) => acc + g.currentAmount, 0) / goals.reduce((acc, g) => acc + g.targetAmount, 0)) * 100)
        : 65; // A nice baseline value to keep the sidebar progress looking active

    return (
        <div id="unified-dashboard-container" className="flex h-screen bg-[#FAFAF8] overflow-hidden font-sans text-gray-800">
            
            {/* 1. LEFT SIDEBAR */}
            <aside id="sidebar-layout" className="w-72 bg-white border-r border-gray-150 h-full flex flex-col justify-between py-6 px-5 shrink-0 z-40 relative shadow-[4px_0_24px_rgba(0,0,0,0.01)]">
                
                {/* Top of Sidebar: Logo & Nav items */}
                <div className="space-y-8">
                    {/* Brand Logo with green mascot */}
                    <div className="flex items-center gap-3">
                        <div className="p-1 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                            <WalletBuddy className="w-10 h-10 animate-bounce-slow" />
                        </div>
                        <div>
                            <span className="text-xl font-black text-gray-900 tracking-tight">Pocket <span className="text-[#10B981]">Saver</span></span>
                            <span className="block text-[9px] text-[#059669] font-black tracking-widest uppercase">Campus Wallet</span>
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="space-y-1">
                        {[
                            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                            { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
                            { id: 'budgets', label: 'Budgets', icon: Sliders },
                            { id: 'goals', label: 'Goals', icon: Target },
                            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                            { id: 'coach', label: 'AI Coach', icon: Bot },
                            { id: 'settings', label: 'Settings', icon: Settings },
                        ].map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleTabChange(item.id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all duration-200 cursor-pointer font-semibold",
                                        isActive
                                            ? "bg-[#E6F4EA] text-[#059669] shadow-sm"
                                            : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                                    )}
                                >
                                    <Icon className={cn("w-5 h-5", isActive ? "text-[#059669]" : "text-gray-400")} />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom of Sidebar: Mascot card */}
                <div className="space-y-4">
                    {/* Cute progress card with mascot */}
                    <div className="bg-gradient-to-br from-emerald-50/40 via-emerald-50/10 to-white border border-emerald-100 p-5 rounded-3xl relative overflow-hidden shadow-sm">
                        <div className="absolute top-2 right-2 opacity-15">
                            <Sparkles className="w-5 h-5 text-emerald-500" />
                        </div>
                        
                        <div className="space-y-3">
                            <span className="text-xs bg-emerald-100/70 text-[#059669] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider text-[9px]">
                                WalletBuddy Tip 💡
                            </span>
                            <h4 className="font-extrabold text-xs text-gray-950 leading-relaxed">
                                You're doing great! 🌟
                            </h4>
                            <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                                Keep saving and achieve your college goals!
                            </p>
                            
                            {/* Progress bar */}
                            <div className="space-y-1">
                                <div className="flex justify-between items-center text-[9px] font-black text-emerald-600">
                                    <span>Total Progress</span>
                                    <span>{overallGoalsProgress.toFixed(0)}% ❤️</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden p-0.5 border border-gray-200/50">
                                    <div 
                                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" 
                                        style={{ width: `${overallGoalsProgress}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Centered green wallet mascot standing proudly inside the card */}
                        <div className="flex justify-center mt-3">
                            <WalletBuddy className="w-16 h-16 animate-bounce-slow" />
                        </div>
                    </div>

                    {/* Logout Button */}
                    <button
                        onClick={() => {
                            logout();
                            navigate('/login');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                        <LogOut className="w-4.5 h-4.5" />
                        <span>Sign Out Account</span>
                    </button>
                </div>
            </aside>

            {/* 2. MAIN FRAMED SPACE */}
            <div id="main-frame" className="flex-1 h-full flex flex-col overflow-hidden">
                
                {/* A. TOP BAR / HEADER */}
                <header id="top-bar-layout" className="h-16 border-b border-gray-150 bg-white px-8 flex items-center justify-between shrink-0 z-30">
                    
                    {/* Left: Top Bar Navigation Links */}
                    <div className="flex items-center space-x-6 h-full">
                        <button
                            onClick={() => handleTabChange('overview')}
                            className={cn(
                                "h-full flex items-center px-1 text-sm font-semibold border-b-2 transition-all cursor-pointer",
                                activeTab === 'overview'
                                    ? "border-[#059669] text-[#059669]"
                                    : "border-transparent text-gray-500 hover:text-gray-900"
                            )}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => handleTabChange('coach')}
                            className={cn(
                                "h-full flex items-center px-1 text-sm font-semibold border-b-2 transition-all cursor-pointer",
                                activeTab === 'coach'
                                    ? "border-[#059669] text-[#059669]"
                                    : "border-transparent text-gray-500 hover:text-gray-900"
                            )}
                        >
                            AI Coach 🤖
                        </button>
                        <Link to="/about" className="h-full flex items-center px-1 text-sm font-semibold text-gray-500 hover:text-gray-900">
                            About
                        </Link>
                        <Link to="/blog" className="h-full flex items-center px-1 text-sm font-semibold text-gray-500 hover:text-gray-900">
                            Blog
                        </Link>
                        <Link to="/contact" className="h-full flex items-center px-1 text-sm font-semibold text-gray-500 hover:text-gray-900">
                            Contact
                        </Link>
                    </div>

                    {/* Right: Controls, Alerts & Profile */}
                    <div className="flex items-center gap-4">
                        
                        {/* Theme Switcher */}
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-full border border-gray-100 hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all cursor-pointer"
                            title="Toggle color theme"
                        >
                            {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
                        </button>

                        {/* Notification Bell */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowNotifications(!showNotifications);
                                    setShowProfileMenu(false);
                                }}
                                className="p-2.5 rounded-full border border-gray-100 hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all relative cursor-pointer"
                            >
                                <Bell className="w-4.5 h-4.5" />
                                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-2">
                                    <div className="px-3.5 py-2 border-b border-gray-100 flex justify-between items-center">
                                        <span className="font-bold text-xs text-gray-900">Notifications</span>
                                        <button onClick={() => setNotifications([])} className="text-[10px] text-[#059669] font-bold">Clear All</button>
                                    </div>
                                    <div className="divide-y divide-gray-50 max-h-60 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <p className="p-4 text-center text-xs text-gray-400">No new notifications</p>
                                        ) : (
                                            notifications.map((n, i) => (
                                                <p key={i} className="p-3 text-[11px] text-gray-600 leading-normal font-medium">{n}</p>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* User Profile dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowProfileMenu(!showProfileMenu);
                                    setShowNotifications(false);
                                }}
                                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full hover:bg-gray-50 border border-gray-100 transition-colors cursor-pointer"
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120&h=120"
                                    alt="User Avatar"
                                    referrerPolicy="no-referrer"
                                    className="w-8 h-8 rounded-full border border-emerald-100 shadow-sm"
                                />
                                <span className="text-xs font-bold text-gray-800">{user?.name || "Bhanu Teja"}</span>
                                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                            </button>

                            {showProfileMenu && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 py-1.5">
                                    <div className="px-4 py-2 border-b border-gray-50 text-left">
                                        <p className="text-xs font-bold text-gray-900">{user?.name || "Bhanu Teja"}</p>
                                        <p className="text-[10px] text-gray-400 truncate mt-0.5">{user?.email || "bhanuteja622@gmail.com"}</p>
                                    </div>
                                    <button
                                        onClick={() => handleTabChange('settings')}
                                        className="w-full text-left px-4 py-2.5 text-xs text-gray-600 hover:bg-gray-50 font-bold transition-all flex items-center gap-2"
                                    >
                                        <Settings className="w-4 h-4 text-gray-400" /> System Settings
                                    </button>
                                    <button
                                        onClick={() => {
                                            logout();
                                            navigate('/login');
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-xs text-red-500 hover:bg-red-50 font-bold transition-all flex items-center gap-2 border-t border-gray-50"
                                    >
                                        <LogOut className="w-4 h-4 text-red-400" /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>
                </header>

                {/* B. SCROLLABLE VIEWPORT CONTENT */}
                <main id="scrollable-content" className="flex-1 overflow-y-auto p-8 bg-[#FAFAF8]">
                    
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-8"
                        >
                            
                            {/* VIEW: OVERVIEW (THE PRIMARY LANDING/MOCKUP VIEW) */}
                            {activeTab === 'overview' && (
                                <>
                                    {/* ROW 1: 3 GORGEOUS HERO METRIC CARDS */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        
                                        {/* Card 1: TOTAL CAMPUS FUNDS */}
                                        <div className="bg-white border border-gray-150 p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.015)] relative overflow-hidden flex flex-col justify-between min-h-[160px] group transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
                                            <div>
                                                <h3 className="text-gray-400 font-extrabold text-[11px] uppercase tracking-wider mb-2">Total Campus Funds</h3>
                                                <p className="text-3xl font-black text-gray-900 tracking-tight font-sans">
                                                    {formatCurrency(balance)}
                                                </p>
                                            </div>
                                            <div className="mt-3 flex items-center">
                                                <span className="inline-flex items-center gap-1 bg-[#E6F4EA] text-[#059669] px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
                                                    <TrendingUp className="w-3 h-3 text-[#059669]" /> +2.5%
                                                </span>
                                                <span className="text-[10px] text-gray-400 font-semibold ml-2">compared to standard allowance</span>
                                            </div>
                                            
                                            {/* Pink Piggy Bank buddy placed cleanly on the right */}
                                            <div className="absolute right-4 bottom-4 w-20 h-20 shrink-0 pointer-events-none group-hover:scale-105 transition-transform duration-300">
                                                <PiggyBankBuddy className="w-full h-full" />
                                            </div>
                                        </div>

                                        {/* Card 2: INCOME & POCKET MONEY */}
                                        <div className="bg-white border border-gray-150 p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.015)] relative overflow-hidden flex flex-col justify-between min-h-[160px] group transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
                                            <div>
                                                <h3 className="text-gray-400 font-extrabold text-[11px] uppercase tracking-wider mb-2">Income & Pocket Money</h3>
                                                <p className="text-3xl font-black text-gray-900 tracking-tight font-sans">
                                                    {formatCurrency(totalIncome)}
                                                </p>
                                            </div>
                                            <div className="mt-3">
                                                <span className="inline-flex items-center bg-[#E6F4EA] text-[#059669] px-2.5 py-1 rounded-full text-xs font-bold">
                                                    Fully Loaded
                                                </span>
                                            </div>
                                            
                                            {/* Money bag mascot (using Backpack Buddy/Savings Coin styling) */}
                                            <div className="absolute right-4 bottom-4 w-20 h-20 shrink-0 pointer-events-none group-hover:scale-105 transition-transform duration-300">
                                                <SavingsCoin className="w-full h-full" />
                                            </div>
                                        </div>

                                        {/* Card 3: CANTEEN & LIVING OUTLAYS */}
                                        <div className="bg-white border border-gray-150 p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.015)] relative overflow-hidden flex flex-col justify-between min-h-[160px] group transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
                                            <div>
                                                <h3 className="text-gray-400 font-extrabold text-[11px] uppercase tracking-wider mb-2">Canteen & Living Outlays</h3>
                                                <p className="text-3xl font-black text-gray-900 tracking-tight font-sans">
                                                    {formatCurrency(totalExpenses)}
                                                </p>
                                            </div>
                                            <div className="mt-3">
                                                <span className="inline-flex items-center bg-red-55/70 text-red-600 border border-red-100 px-2.5 py-1 rounded-full text-xs font-bold">
                                                    Carefully Monitored
                                                </span>
                                            </div>
                                            
                                            {/* Cute Coffee cup mascot */}
                                            <div className="absolute right-4 bottom-4 w-20 h-20 shrink-0 pointer-events-none group-hover:scale-105 transition-transform duration-300">
                                                <CoffeeBuddy className="w-full h-full" />
                                            </div>
                                        </div>

                                    </div>

                                    {/* ROW 2: SAVINGS GOALS & MONTHLY BUDGETS COLUMNS */}
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                        
                                        {/* SAVINGS GOALS (Left Column, 7/12 width) */}
                                        <div className="lg:col-span-7 bg-white border border-gray-150 rounded-[28px] p-6 shadow-sm space-y-6">
                                            <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-base font-black text-gray-900 tracking-tight">Savings Goals</h3>
                                                    <span className="bg-[#E6F4EA] text-[#059669] text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                                                        MILESTONES 🎯
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => setIsAddingGoal(!isAddingGoal)}
                                                    className="inline-flex items-center text-[#059669] hover:text-[#047857] text-xs font-bold uppercase tracking-wider bg-emerald-50 hover:bg-emerald-100/60 border border-emerald-100 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                                                >
                                                    <Plus className="w-3.5 h-3.5 mr-1" /> Add Goal
                                                </button>
                                            </div>

                                            {/* Expandable Add Goal form */}
                                            {isAddingGoal && (
                                                <motion.form 
                                                    initial={{ opacity: 0, y: -8 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    onSubmit={handleAddGoal} 
                                                    className="p-5 bg-gray-50 border border-gray-150 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
                                                >
                                                    <input
                                                        type="text"
                                                        placeholder="Goal Title (e.g. iPad)"
                                                        required
                                                        value={newGoal.name}
                                                        onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                                                        className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669] text-gray-900"
                                                    />
                                                    <input
                                                        type="number"
                                                        placeholder="Target (₹)"
                                                        required
                                                        value={newGoal.targetAmount}
                                                        onChange={e => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                                                        className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                                                    />
                                                    <input
                                                        type="number"
                                                        placeholder="Saved so far (₹)"
                                                        value={newGoal.currentAmount}
                                                        onChange={e => setNewGoal({ ...newGoal, currentAmount: e.target.value })}
                                                        className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                                                    />
                                                    <button type="submit" className="bg-[#059669] hover:bg-[#047857] text-white px-4 py-2.5 rounded-xl font-extrabold uppercase transition-all shadow cursor-pointer text-[10px]">
                                                        Create Goal
                                                    </button>
                                                </motion.form>
                                            )}

                                            {/* Goals listing or empty state */}
                                            {goals.length === 0 ? (
                                                <div className="py-8 text-center flex flex-col items-center justify-center space-y-5">
                                                    {/* Yellow graduation star centered with soft circles */}
                                                    <div className="relative p-6 bg-yellow-50/50 rounded-full flex items-center justify-center w-28 h-28 border border-yellow-100">
                                                        <GraduationStar className="w-20 h-20 animate-bounce-slow" />
                                                    </div>
                                                    <div className="space-y-1 max-w-sm">
                                                        <h4 className="font-extrabold text-gray-900 text-sm">No Active Savings Goals yet</h4>
                                                        <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                                                            Set a college milestone or a big target, and the Graduation Star companion will guide your saving progress!
                                                        </p>
                                                    </div>
                                                    <button 
                                                        onClick={() => setIsAddingGoal(true)}
                                                        className="bg-[#059669] hover:bg-[#047857] text-white font-extrabold px-6 py-3 rounded-full text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
                                                    >
                                                        DEFINE FIRST GOAL 🚀
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {goals.map(goal => {
                                                        const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                                                        return (
                                                            <div key={goal.id} className="p-4 bg-gray-50/50 border border-gray-150 rounded-2xl flex flex-col justify-between shadow-sm relative group overflow-hidden">
                                                                <div className="flex justify-between items-start">
                                                                    <div>
                                                                        <span className="text-[10px] bg-emerald-100 text-[#059669] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                                                                            Milestone 💎
                                                                        </span>
                                                                        <h4 className="font-black text-gray-900 text-sm mt-1.5 group-hover:text-[#059669] transition-colors">{goal.name}</h4>
                                                                        <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">Target: {formatCurrency(goal.targetAmount)}</p>
                                                                    </div>
                                                                    <button 
                                                                        onClick={() => deleteGoal(goal.id)} 
                                                                        className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>

                                                                <div className="mt-4 space-y-1.5">
                                                                    <div className="flex justify-between text-[10px] font-black">
                                                                        <span className="text-gray-600">{formatCurrency(goal.currentAmount)} saved</span>
                                                                        <span className="text-[#059669]">{progress.toFixed(0)}%</span>
                                                                    </div>
                                                                    <div className="h-2 bg-gray-200/60 rounded-full overflow-hidden p-0.5 border border-gray-100">
                                                                        <div 
                                                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                                                                            style={{ width: `${progress}%` }}
                                                                        />
                                                                    </div>
                                                                </div>

                                                                {/* Simple increment buttons */}
                                                                <div className="mt-4 flex gap-2">
                                                                    <button
                                                                        onClick={() => updateGoalProgress(goal.id, 100)}
                                                                        className="flex-1 py-1.5 text-[9px] font-black uppercase tracking-wider bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-lg transition-all cursor-pointer"
                                                                    >
                                                                        + ₹100
                                                                    </button>
                                                                    <button
                                                                        onClick={() => updateGoalProgress(goal.id, 500)}
                                                                        className="flex-1 py-1.5 text-[9px] font-black uppercase tracking-wider bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-lg transition-all cursor-pointer"
                                                                    >
                                                                        + ₹500
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>

                                        {/* MONTHLY BUDGETS (Right Column, 5/12 width) */}
                                        <div className="lg:col-span-5 bg-white border border-gray-150 rounded-[28px] p-6 shadow-sm space-y-6">
                                            <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-base font-black text-gray-900 tracking-tight">Monthly Budgets</h3>
                                                    <span className="bg-[#E6F4EA] text-[#059669] text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                                                        LIMITS ⚖️
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Exact list of 5 categories styling from mockup */}
                                            <div className="space-y-5">
                                                {[
                                                    { id: 'Food', name: 'Food', mascot: 'Pizza Pal', buddy: PizzaPal, defaultLimit: 500, barColor: 'bg-[#10B981]' },
                                                    { id: 'Utilities', name: 'Utilities', mascot: 'Bus Buddy', buddy: BusBuddy, defaultLimit: 250, barColor: 'bg-[#FBBF24]' },
                                                    { id: 'Rent', name: 'Rent', mascot: 'Wallet Buddy', buddy: WalletBuddy, defaultLimit: 1500, barColor: 'bg-[#10B981]' },
                                                    { id: 'Shopping', name: 'Shopping', mascot: 'Backpack Buddy', buddy: BackpackBuddy, defaultLimit: 300, barColor: 'bg-pink-500' },
                                                    { id: 'Entertainment', name: 'Entertainment', mascot: 'Entertainment Buddy', buddy: EntertainmentBuddy, defaultLimit: 200, barColor: 'bg-indigo-500' },
                                                ].map((cat) => {
                                                    const spent = transactions
                                                        .filter(t => t.type === 'expense' && t.category === cat.id)
                                                        .reduce((sum, t) => sum + t.amount, 0);
                                                    
                                                    const limit = budgets[cat.id] !== undefined ? budgets[cat.id] : cat.defaultLimit;
                                                    const percent = Math.min(100, limit > 0 ? (spent / limit) * 100 : 0);
                                                    const MascotIcon = cat.buddy;

                                                    return (
                                                        <div key={cat.id} className="flex items-center gap-4">
                                                            {/* Mini circular mascot avatar */}
                                                            <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 shrink-0 flex items-center justify-center p-1 shadow-inner">
                                                                <MascotIcon className="w-9 h-9" />
                                                            </div>

                                                            {/* Progress, text & input info */}
                                                            <div className="flex-1 space-y-1">
                                                                <div className="flex justify-between items-center">
                                                                    <div className="flex flex-col">
                                                                        <span className="text-xs font-black text-gray-900 leading-tight">{cat.name}</span>
                                                                        <span className="text-[8px] text-[#059669] font-black uppercase tracking-widest">{cat.mascot.toUpperCase()}</span>
                                                                    </div>

                                                                    {/* Spent / Limit input box */}
                                                                    <div className="bg-gray-50 border border-gray-150 rounded-lg px-2 py-1 flex items-center text-[10px] font-semibold text-gray-500">
                                                                        <span>₹{spent.toFixed(0)} /</span>
                                                                        <input
                                                                            type="number"
                                                                            value={limit === 0 ? '' : limit}
                                                                            placeholder="0"
                                                                            onChange={(e) => updateBudgetLimit(cat.id, parseFloat(e.target.value) || 0)}
                                                                            className="w-10 bg-transparent border-none text-center font-black text-gray-900 focus:outline-none p-0 ml-1"
                                                                        />
                                                                    </div>
                                                                </div>

                                                                {/* Custom Progress bar */}
                                                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden p-0.5 border border-gray-150">
                                                                    <div 
                                                                        className={cn(
                                                                            "h-full rounded-full transition-all duration-500",
                                                                            percent >= 100 ? "bg-red-500" :
                                                                            percent >= 80 ? "bg-amber-400" :
                                                                            cat.barColor
                                                                        )}
                                                                        style={{ width: `${percent}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                    </div>

                                    {/* ROW 3: 4 MINI METRIC CARDS */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        
                                        {/* Today's Expense */}
                                        <div className="bg-white border border-gray-150 p-5 rounded-[22px] flex items-center gap-3.5 shadow-sm">
                                            <div className="w-11 h-11 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 border border-emerald-100">
                                                <WalletBuddy className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider leading-none">Today's Expense</p>
                                                <p className="text-lg font-black text-gray-900 mt-1">{formatCurrency(todayExpenses)}</p>
                                                <p className="text-[9px] text-[#059669] font-bold mt-0.5">↘ -0% from yesterday</p>
                                            </div>
                                        </div>

                                        {/* This Month */}
                                        <div className="bg-white border border-gray-150 p-5 rounded-[22px] flex items-center gap-3.5 shadow-sm">
                                            <div className="w-11 h-11 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 shrink-0 border border-purple-100">
                                                <PhoneBuddy className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider leading-none">This Month</p>
                                                <p className="text-lg font-black text-gray-900 mt-1">{formatCurrency(thisMonthExpenses)}</p>
                                                <p className="text-[9px] text-purple-600 font-bold mt-0.5">↘ -0% from last month</p>
                                            </div>
                                        </div>

                                        {/* Total Savings */}
                                        <div className="bg-white border border-gray-150 p-5 rounded-[22px] flex items-center gap-3.5 shadow-sm">
                                            <div className="w-11 h-11 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0 border border-amber-100">
                                                <SavingsCoin className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider leading-none">Total Savings</p>
                                                <p className="text-lg font-black text-gray-900 mt-1">{formatCurrency(totalSavingsSum)}</p>
                                                <p className="text-[9px] text-amber-600 font-bold mt-0.5">📈 Keep going!</p>
                                            </div>
                                        </div>

                                        {/* Streak */}
                                        <div className="bg-white border border-gray-150 p-5 rounded-[22px] flex items-center gap-3.5 shadow-sm cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={handleIncrementStreak}>
                                            <div className="w-11 h-11 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0 border border-blue-100">
                                                <Trophy className="w-5 h-5 text-blue-500" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider leading-none">Streak</p>
                                                <p className="text-lg font-black text-gray-900 mt-1">{streak} Days</p>
                                                <p className="text-[9px] text-blue-600 font-bold mt-0.5">🔥 Start your streak!</p>
                                            </div>
                                        </div>

                                    </div>

                                    {/* ROW 4: BEAUTIFUL BOTTOM LANDSCAPE BANNER */}
                                    <div className="bg-[#EAF6EC] border border-emerald-100/40 rounded-[28px] p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-[0_4px_12px_rgba(0,0,0,0.01)] min-h-[140px] gap-6">
                                        
                                        {/* Background Sparkles */}
                                        <div className="absolute top-2 left-10 opacity-15">
                                            <Sparkles className="w-8 h-8 text-emerald-500" />
                                        </div>

                                        {/* Left text message */}
                                        <div className="space-y-1 text-center md:text-left">
                                            <h2 className="text-xl md:text-2xl font-black text-gray-950 tracking-tight leading-snug">
                                                Small Steps Today, Big Freedom Tomorrow! 💚
                                            </h2>
                                            <p className="text-xs text-gray-500 font-semibold">
                                                You've got this, {user?.name || "Bhanu"}!
                                            </p>
                                        </div>

                                        {/* Right mascot illustrations exactly matching the mockup */}
                                        <div className="flex items-center gap-6 z-10 shrink-0">
                                            {/* Potted plant mascot with face */}
                                            <div className="relative">
                                                <CoffeeBuddy className="w-14 h-14" />
                                                <span className="block text-[8px] text-center text-gray-400 font-bold mt-0.5">Study Room</span>
                                            </div>
                                            
                                            {/* Bouncing gold coins in mid air */}
                                            <div className="animate-bounce">
                                                <SavingsCoin className="w-12 h-12" />
                                            </div>

                                            {/* Books stack with Backpack buddy mascot on right */}
                                            <div className="flex items-end gap-2">
                                                <div className="flex flex-col -space-y-2 shrink-0">
                                                    <div className="w-10 h-3 bg-blue-400 border border-blue-500 rounded-sm shadow-sm" />
                                                    <div className="w-11 h-3 bg-amber-400 border border-amber-500 rounded-sm shadow-sm" />
                                                    <div className="w-12 h-3.5 bg-rose-400 border border-rose-500 rounded-sm shadow-sm" />
                                                </div>
                                                <div className="relative">
                                                    <BackpackBuddy className="w-14 h-14" />
                                                    <span className="absolute -top-1.5 -right-1.5 text-xs">🌸</span>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </>
                            )}

                            {/* VIEW: TRANSACTIONS (INTEGRATED FULL FEATURE TABLE) */}
                            {activeTab === 'transactions' && (
                                <div className="space-y-8">
                                    
                                    {/* AI Quick-Add Bar */}
                                    <div className="bg-white border border-gray-150 p-6 rounded-[28px] space-y-3 shadow-sm relative overflow-hidden">
                                        <div className="absolute -right-8 -bottom-8 opacity-5 pointer-events-none">
                                            <SavingsCoin className="w-32 h-32" />
                                        </div>
                                        <div className="flex items-center space-x-2 text-[#059669] font-extrabold text-xs uppercase tracking-wider">
                                            <Sparkles className="h-4 w-4 text-[#059669] animate-pulse" />
                                            <span>AI Quick-Add (Campus Express Ledger)</span>
                                        </div>
                                        <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-3 relative z-10">
                                            <div className="flex-1 relative">
                                                <input 
                                                    type="text"
                                                    placeholder='Try: "Spent 120 on pizza" or "Got 1500 pocket money" or "Canteen coffee was 75"'
                                                    value={quickAddInput}
                                                    onChange={(e) => setQuickAddInput(e.target.value)}
                                                    disabled={isParsing}
                                                    className="w-full pl-5 pr-12 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#059669] text-sm shadow-inner placeholder-gray-400 font-medium text-gray-900"
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    {isParsing ? (
                                                        <motion.div 
                                                            animate={{ rotate: 360 }}
                                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                                            className="w-5 h-5 border-2 border-[#059669] border-t-transparent rounded-full"
                                                        />
                                                    ) : (
                                                        <SavingsCoin className="w-6 h-6 opacity-40" />
                                                    )}
                                                </div>
                                            </div>
                                            <button 
                                                type="submit" 
                                                disabled={isParsing || !quickAddInput.trim()}
                                                className="px-6 py-3.5 bg-[#059669] hover:bg-[#047857] text-white font-extrabold rounded-2xl text-sm transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                                            >
                                                {isParsing ? 'Parsing...' : 'Express Add'}
                                                <ArrowUpRight className="h-4 w-4" />
                                            </button>
                                        </form>
                                        {quickAddFeedback && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={cn(
                                                    "text-xs px-4 py-2.5 rounded-2xl border font-bold flex items-center gap-2",
                                                    feedbackType === 'success' ? "bg-emerald-50 border-emerald-100 text-emerald-800" :
                                                    feedbackType === 'error' ? "bg-red-50 border-red-100 text-red-800" :
                                                    "bg-gray-50 border-gray-150 text-sky-800"
                                                )}
                                            >
                                                <span>{feedbackType === 'success' ? '✨' : feedbackType === 'error' ? '❌' : 'ℹ️'}</span>
                                                <span>{quickAddFeedback}</span>
                                            </motion.div>
                                        )}
                                    </div>

                                    {/* Table Content & Export Block */}
                                    <div className="bg-white rounded-[28px] border border-gray-150 overflow-hidden shadow-sm">
                                        
                                        {/* Table Header block */}
                                        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
                                            <div>
                                                <h3 className="text-base font-black text-gray-900 tracking-tight flex items-center gap-2">
                                                    Recent Transactions <span className="text-xs bg-gray-150 text-gray-600 px-2.5 py-1 rounded-full font-bold uppercase">History 📑</span>
                                                </h3>
                                                <p className="text-xs text-gray-400 font-semibold mt-1">Manual entry forms and data logs</p>
                                            </div>

                                            <div className="flex gap-2 self-stretch sm:self-auto shrink-0">
                                                {/* Export dropdown */}
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setShowExportMenu(!showExportMenu)}
                                                        className="flex items-center px-4 py-2.5 bg-white border border-gray-200 hover:border-[#059669]/30 rounded-xl shadow-sm text-xs font-bold text-gray-700 transition-all cursor-pointer"
                                                    >
                                                        <Download className="h-4 w-4 mr-2 text-[#059669]" /> Export
                                                    </button>
                                                    {showExportMenu && (
                                                        <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-xl border border-gray-100 z-50 p-1 divide-y divide-gray-50">
                                                            <button onClick={exportToCSV} className="w-full px-4 py-2 text-left hover:bg-gray-50 rounded-lg flex items-center text-xs font-semibold text-gray-700 cursor-pointer">
                                                                <FileText className="h-4 w-4 mr-2 text-amber-500" /> CSV
                                                            </button>
                                                            <button onClick={exportToExcel} className="w-full px-4 py-2 text-left hover:bg-gray-50 rounded-lg flex items-center text-xs font-semibold text-gray-700 cursor-pointer">
                                                                <FileSpreadsheet className="h-4 w-4 mr-2 text-emerald-500" /> Excel
                                                            </button>
                                                            <button onClick={exportToPDF} className="w-full px-4 py-2 text-left hover:bg-gray-50 rounded-lg flex items-center text-xs font-semibold text-gray-700 cursor-pointer">
                                                                <FileText className="h-4 w-4 mr-2 text-rose-500" /> PDF
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={() => setIsAdding(!isAdding)}
                                                    className="inline-flex items-center px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-xs font-bold uppercase transition-all shadow-sm cursor-pointer"
                                                >
                                                    <Plus className="h-4 w-4 mr-1.5" /> Manual Add
                                                </button>
                                            </div>
                                        </div>

                                        {/* Expandable Manual Form */}
                                        {isAdding && (
                                            <motion.form 
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                onSubmit={handleAddTransaction} 
                                                className="p-6 bg-gray-50/50 border-b border-gray-150 grid grid-cols-1 md:grid-cols-5 gap-3.5 text-xs font-semibold"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Description (e.g. Starbucks Mocha)"
                                                    required
                                                    value={newTransaction.description}
                                                    onChange={e => setNewTransaction({ ...newTransaction, description: e.target.value })}
                                                    className="md:col-span-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                                                />
                                                <input
                                                    type="number"
                                                    placeholder="Amount (₹)"
                                                    required
                                                    value={newTransaction.amount}
                                                    onChange={e => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                                                />
                                                <select
                                                    value={newTransaction.category}
                                                    onChange={e => setNewTransaction({ ...newTransaction, category: e.target.value })}
                                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669] text-gray-700"
                                                >
                                                    {newTransaction.type === 'income' ? (
                                                        <>
                                                            <option value="Salary">Salary 💰</option>
                                                            <option value="Investments">Investments 📈</option>
                                                            <option value="General">General 📦</option>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <option value="Food">Food 🍔</option>
                                                            <option value="Utilities">Utilities ⚡</option>
                                                            <option value="Rent">Rent 🏠</option>
                                                            <option value="Shopping">Shopping 🛒</option>
                                                            <option value="Entertainment">Entertainment 🎬</option>
                                                            <option value="Travel">Travel ✈️</option>
                                                            <option value="Healthcare">Healthcare 🏥</option>
                                                            <option value="General">General 📦</option>
                                                        </>
                                                    )}
                                                </select>
                                                <select
                                                    value={newTransaction.type}
                                                    onChange={e => {
                                                        const newType = e.target.value as TransactionType;
                                                        setNewTransaction({ 
                                                            ...newTransaction, 
                                                            type: newType,
                                                            category: newType === 'income' ? 'Salary' : 'General'
                                                        });
                                                    }}
                                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669] text-gray-700"
                                                >
                                                    <option value="expense">Expense</option>
                                                    <option value="income">Income</option>
                                                </select>
                                                <button type="submit" className="bg-[#059669] hover:bg-[#047857] text-white px-4 py-2.5 rounded-xl font-black uppercase transition-all shadow cursor-pointer text-[10px]">
                                                    Save Record
                                                </button>
                                            </motion.form>
                                        )}

                                        {/* Transactions table */}
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50/70 border-b border-gray-100 text-gray-400 text-[10px] font-black uppercase tracking-wider">
                                                    <tr>
                                                        <th className="px-6 py-3.5">Details</th>
                                                        <th className="px-6 py-3.5">Category</th>
                                                        <th className="px-6 py-3.5">Date</th>
                                                        <th className="px-6 py-3.5">Amount</th>
                                                        <th className="px-6 py-3.5">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50 font-semibold text-xs">
                                                    {transactions.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-semibold">
                                                                <div className="flex flex-col items-center justify-center space-y-3">
                                                                    <WalletBuddy className="w-16 h-16 opacity-30 animate-pulse" />
                                                                    <p>No transactions yet. Add one to get started! ✨</p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        transactions.map((t) => {
                                                            let badgeColor = "bg-gray-100 text-gray-600 border border-gray-200/50";
                                                            if (t.category === 'Food') badgeColor = "bg-amber-50 text-amber-600 border border-amber-100";
                                                            else if (t.category === 'Utilities') badgeColor = "bg-blue-50 text-blue-600 border border-blue-100";
                                                            else if (t.category === 'Rent') badgeColor = "bg-pink-50 text-pink-600 border border-pink-100";
                                                            else if (t.category === 'Shopping') badgeColor = "bg-teal-50 text-teal-600 border border-teal-100";
                                                            else if (t.category === 'Entertainment') badgeColor = "bg-indigo-50 text-indigo-600 border border-indigo-100";
                                                            else if (t.category === 'Salary') badgeColor = "bg-emerald-50 text-emerald-600 border border-emerald-100";
                                                            
                                                            return (
                                                                <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                                                                    <td className="px-6 py-4 text-gray-900 font-bold">{t.description}</td>
                                                                    <td className="px-6 py-4">
                                                                        <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", badgeColor)}>
                                                                            {t.category}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-gray-400 text-[10px]">{formatDate(new Date(t.date))}</td>
                                                                    <td className={cn("px-6 py-4 font-black text-sm", t.type === 'income' ? 'text-emerald-500' : 'text-red-500')}>
                                                                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <button
                                                                            onClick={() => deleteTransaction(t.id)}
                                                                            className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                                                        >
                                                                            <Trash2 className="w-4.5 h-4.5" />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                    </div>
                                </div>
                            )}

                            {/* VIEW: BUDGETS CONFIGURATION */}
                            {activeTab === 'budgets' && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-gray-150 p-6 rounded-[28px] shadow-sm space-y-4">
                                        <div className="border-b border-gray-50 pb-3">
                                            <h3 className="text-base font-black text-gray-900">Monthly Budgets Manager</h3>
                                            <p className="text-xs text-gray-400 mt-1">Set monthly expenditure guidelines for your college budget categories. Adjust targets below:</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                            {Object.keys(budgets).map(cat => {
                                                const spent = transactions
                                                    .filter(t => t.type === 'expense' && t.category === cat)
                                                    .reduce((sum, t) => sum + t.amount, 0);
                                                const limit = budgets[cat];
                                                const percent = Math.min(100, limit > 0 ? (spent / limit) * 100 : 0);

                                                return (
                                                    <div key={cat} className="p-5 bg-gray-50 border border-gray-150 rounded-2xl space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <h4 className="font-extrabold text-gray-900 text-sm">{cat} Budget</h4>
                                                                <p className="text-[10px] text-gray-400">Spent ₹{spent} of limit ₹{limit}</p>
                                                            </div>
                                                            <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs">
                                                                <input
                                                                    type="number"
                                                                    value={limit === 0 ? '' : limit}
                                                                    placeholder="0"
                                                                    onChange={(e) => updateBudgetLimit(cat, parseFloat(e.target.value) || 0)}
                                                                    className="w-16 bg-transparent border-none text-center font-black text-[#059669] focus:outline-none p-0"
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* Slider control */}
                                                        <div className="space-y-1">
                                                            <input 
                                                                type="range" 
                                                                min="0" 
                                                                max="5000" 
                                                                step="50"
                                                                value={limit}
                                                                onChange={(e) => updateBudgetLimit(cat, parseInt(e.target.value, 10))}
                                                                className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#059669]"
                                                            />
                                                            <div className="h-2 bg-white rounded-full overflow-hidden p-0.5 border border-gray-200">
                                                                <div 
                                                                    className={cn(
                                                                        "h-full rounded-full transition-all duration-300",
                                                                        percent >= 100 ? "bg-red-500" :
                                                                        percent >= 80 ? "bg-amber-400" : "bg-emerald-500"
                                                                    )}
                                                                    style={{ width: `${percent}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* VIEW: GOALS DETAILED */}
                            {activeTab === 'goals' && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-gray-150 p-6 rounded-[28px] shadow-sm space-y-4">
                                        <div className="border-b border-gray-50 pb-3 flex justify-between items-center">
                                            <div>
                                                <h3 className="text-base font-black text-gray-900">Savings Milestones Manager</h3>
                                                <p className="text-xs text-gray-400 mt-1">Track and manage active college funds, tech purchases, or graduation savings.</p>
                                            </div>
                                            <button
                                                onClick={() => setIsAddingGoal(!isAddingGoal)}
                                                className="px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-xs font-bold uppercase cursor-pointer"
                                            >
                                                Create Goal
                                            </button>
                                        </div>

                                        {isAddingGoal && (
                                            <form onSubmit={handleAddGoal} className="p-5 bg-gray-50 border border-gray-150 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                                                <input
                                                    type="text"
                                                    placeholder="Goal Title (e.g. New Scooter)"
                                                    required
                                                    value={newGoal.name}
                                                    onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                                                    className="px-3 py-2 border border-gray-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-[#059669]"
                                                />
                                                <input
                                                    type="number"
                                                    placeholder="Target Amount (₹)"
                                                    required
                                                    value={newGoal.targetAmount}
                                                    onChange={e => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                                                    className="px-3 py-2 border border-gray-200 bg-white rounded-lg focus:outline-none"
                                                />
                                                <input
                                                    type="number"
                                                    placeholder="Initial Saved (₹)"
                                                    value={newGoal.currentAmount}
                                                    onChange={e => setNewGoal({ ...newGoal, currentAmount: e.target.value })}
                                                    className="px-3 py-2 border border-gray-200 bg-white rounded-lg focus:outline-none"
                                                />
                                                <button type="submit" className="bg-[#059669] hover:bg-[#047857] text-white rounded-lg font-black uppercase text-[10px] cursor-pointer">
                                                    Save Goal
                                                </button>
                                            </form>
                                        )}

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                                            {goals.map(goal => {
                                                const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                                                return (
                                                    <div key={goal.id} className="p-5 bg-gray-50 border border-gray-150 rounded-2xl relative space-y-4 shadow-inner">
                                                        <div className="flex justify-between items-start">
                                                            <div className="flex items-center gap-2">
                                                                <div className="p-2.5 bg-white rounded-xl border border-gray-200">
                                                                    <Target className="w-5 h-5 text-emerald-500" />
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-extrabold text-gray-900 text-sm">{goal.name}</h4>
                                                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Target: {formatCurrency(goal.targetAmount)}</p>
                                                                </div>
                                                            </div>
                                                            <button onClick={() => deleteGoal(goal.id)} className="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors">
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <div className="flex justify-between text-[10px] font-black">
                                                                <span className="text-gray-600">{formatCurrency(goal.currentAmount)} saved</span>
                                                                <span className="text-[#059669]">{progress.toFixed(0)}%</span>
                                                            </div>
                                                            <div className="h-2.5 bg-white rounded-full overflow-hidden p-0.5 border border-gray-200">
                                                                <div 
                                                                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                                                    style={{ width: `${progress}%` }}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => updateGoalProgress(goal.id, 100)}
                                                                className="flex-1 py-1.5 text-[10px] font-extrabold uppercase bg-white border border-gray-200 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer text-gray-700"
                                                            >
                                                                + ₹100
                                                            </button>
                                                            <button
                                                                onClick={() => updateGoalProgress(goal.id, 1000)}
                                                                className="flex-1 py-1.5 text-[10px] font-extrabold uppercase bg-white border border-gray-200 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer text-gray-700"
                                                            >
                                                                + ₹1000
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* VIEW: ANALYTICS CHARTS */}
                            {activeTab === 'analytics' && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-white p-6 rounded-[28px] border border-gray-150 shadow-sm">
                                        <h3 className="text-base font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                                            Income vs Outflow <span className="text-xs bg-gray-100 text-emerald-600 px-2.5 py-1 rounded-full font-bold uppercase">Analytics 📊</span>
                                        </h3>
                                        <div className="h-80">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={monthlyData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />
                                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                                                    <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                                                    <RechartsTooltip
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '16px', color: '#111827' }}
                                                    />
                                                    <Bar dataKey="income" fill="#10B981" radius={[6, 6, 0, 0]} name="Income" />
                                                    <Bar dataKey="expense" fill="#EF4444" radius={[6, 6, 0, 0]} name="Expense" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    <div className="bg-white p-6 rounded-[28px] border border-gray-150 shadow-sm">
                                        <h3 className="text-base font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                                            Expense Breakdown <span className="text-xs bg-gray-100 text-purple-600 px-2.5 py-1 rounded-full font-bold uppercase">Allocation 🥧</span>
                                        </h3>
                                        <div className="h-80">
                                            {expenseByCategory.length === 0 ? (
                                                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-gray-400">
                                                    <Bot className="w-12 h-12 opacity-30" />
                                                    <p className="text-xs font-semibold">No expense records found to allocate.</p>
                                                </div>
                                            ) : (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={expenseByCategory}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={60}
                                                            outerRadius={95}
                                                            paddingAngle={5}
                                                            dataKey="value"
                                                        >
                                                            {expenseByCategory.map((_, index) => (
                                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                            ))}
                                                        </Pie>
                                                        <RechartsTooltip
                                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '16px', color: '#111827' }}
                                                        />
                                                        <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* VIEW: AI COACH PANEL (INTEGRATED FROM POCKETCOACH.TSX) */}
                            {activeTab === 'coach' && (
                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                    {/* Left main chat module */}
                                    <div className="lg:col-span-3 flex flex-col h-[calc(100vh-14rem)] min-h-[500px] bg-white border border-gray-200 rounded-[28px] overflow-hidden shadow-sm">
                                        {/* Header */}
                                        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                                                    <Sparkles className="h-5 w-5 text-[#059669]" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900 text-sm">PocketCoach AI Assistant</h3>
                                                    <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">
                                                        Active • Powered by {aiProvider === 'groq' ? 'Groq (Llama 3.3 70B)' : 'Gemini 1.5 Flash'}
                                                    </p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    const init: ChatMessage[] = [
                                                        { role: 'model' as const, text: "Hello! I'm **PocketCoach AI**, your personal college finance companion. Ask me anything!" }
                                                    ];
                                                    setCoachMessages(init);
                                                }}
                                                className="text-[10px] bg-red-50 text-red-500 hover:bg-red-100 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider transition-all"
                                            >
                                                Clear History
                                            </button>
                                        </div>

                                        {/* Messages box scroll */}
                                        <div className="flex-1 overflow-y-auto p-6 space-y-5">
                                            {coachMessages.map((msg, index) => (
                                                <div key={index} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                                                    <div className={cn(
                                                        "max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed font-semibold shadow-sm",
                                                        msg.role === 'user'
                                                            ? "bg-[#059669] text-white rounded-tr-none"
                                                            : "bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200/40"
                                                    )}>
                                                        <p className="whitespace-pre-line">
                                                            {msg.text.split('**').map((part: string, i: number) => i % 2 === 1 ? <strong key={i} className="font-bold text-gray-950 underline decoration-[#059669] decoration-2">{part}</strong> : part)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                            
                                            {isCoachLoading && (
                                                <div className="flex justify-start">
                                                    <div className="bg-gray-100 text-gray-400 rounded-2xl rounded-tl-none px-4 py-3 text-xs border border-gray-200/50 flex items-center space-x-2 font-bold">
                                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                    </div>
                                                </div>
                                            )}

                                            {coachErrorMsg && (
                                                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <span>{coachErrorMsg}</span>
                                                </div>
                                            )}
                                            <div ref={chatEndRef} />
                                        </div>

                                        {/* Input Box */}
                                        <form onSubmit={handleCoachSend} className="p-4 border-t border-gray-100 bg-gray-50/50 flex gap-2 shrink-0">
                                            <input
                                                type="text"
                                                placeholder="Ask about your budget, savings tips, shared expenses..."
                                                value={coachInput}
                                                onChange={(e) => setCoachInput(e.target.value)}
                                                disabled={isCoachLoading}
                                                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#059669] text-xs font-semibold"
                                            />
                                            <button
                                                type="submit"
                                                disabled={isCoachLoading || !coachInput.trim()}
                                                className="p-3 bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer"
                                            >
                                                <Send className="h-4.5 w-4.5" />
                                            </button>
                                        </form>

                                    </div>

                                    {/* Right assistance info */}
                                    <div className="space-y-6">
                                        <div className="bg-white border border-gray-200 p-6 rounded-[28px] shadow-sm">
                                            <h4 className="font-extrabold text-gray-900 mb-4 flex items-center gap-2 text-xs uppercase tracking-wider">
                                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                                                Live Budget Warnings
                                            </h4>
                                            
                                            {(() => {
                                                const overspendList = Object.keys(budgets).filter(cat => {
                                                    const spent = transactions
                                                        .filter(t => t.type === 'expense' && t.category === cat)
                                                        .reduce((sum, t) => sum + t.amount, 0);
                                                    return spent > budgets[cat];
                                                });

                                                return overspendList.length === 0 ? (
                                                    <p className="text-xs text-gray-400 font-semibold leading-relaxed">
                                                        All category spends are within your specified guidelines. Great monitoring, Bhanu!
                                                    </p>
                                                ) : (
                                                    <div className="space-y-3">
                                                        {overspendList.map(cat => {
                                                            const spent = transactions
                                                                .filter(t => t.type === 'expense' && t.category === cat)
                                                                .reduce((sum, t) => sum + t.amount, 0);
                                                            const limit = budgets[cat];
                                                            return (
                                                                <div key={cat} className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl text-xs space-y-1">
                                                                    <div className="flex justify-between font-black text-amber-800">
                                                                        <span>{cat} Breach!</span>
                                                                        <span>{((spent / limit) * 100).toFixed(0)}%</span>
                                                                    </div>
                                                                    <p className="text-[10px] text-amber-600 font-bold leading-normal">
                                                                        Spent {formatCurrency(spent)} of your {formatCurrency(limit)} budget guidelines.
                                                                    </p>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                );
                                            })()}
                                        </div>

                                        <div className="bg-white border border-gray-200 p-6 rounded-[28px] shadow-sm">
                                            <h4 className="font-extrabold text-gray-900 mb-4 flex items-center gap-2 text-xs uppercase tracking-wider">
                                                <HelpCircle className="h-4 w-4 text-[#059669]" />
                                                Suggested Queries
                                            </h4>
                                            <div className="flex flex-col gap-2">
                                                {[
                                                    "Summarize my recent transactions.",
                                                    "How can I cut down on Food spending?",
                                                    "How long will it take to hit my goals?",
                                                    "Draft a student saving strategy for me."
                                                ].map((query, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => setCoachInput(query)}
                                                        className="text-left text-xs p-2.5 bg-gray-50 hover:bg-gray-100 hover:border-[#059669] rounded-xl text-gray-600 font-bold border border-gray-100 transition-colors"
                                                    >
                                                        {query}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* VIEW: SETTINGS */}
                            {activeTab === 'settings' && (
                                <div className="max-w-2xl mx-auto">
                                    <div className="bg-white border border-gray-150 p-8 rounded-[28px] shadow-sm space-y-6">
                                        <div className="border-b border-gray-100 pb-4">
                                            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                                <Settings className="w-5 h-5 text-[#059669]" />
                                                System Preferences
                                            </h3>
                                            <p className="text-xs text-gray-400 mt-1">Configure your preferred AI Provider & API Keys.</p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Key detail info block */}
                                            <div className="p-5 bg-gradient-to-r from-emerald-50/20 to-teal-50/10 border border-emerald-100 rounded-2xl flex items-start gap-3">
                                                <Shield className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                                                <div className="text-xs leading-relaxed font-semibold">
                                                    <h4 className="font-black text-gray-900">Privacy & Secure Routing</h4>
                                                    <p className="text-gray-500 mt-1">
                                                        Keys configured here are stored securely in your browser's local storage and routed via server proxy. Your financial records are never saved on external servers.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Provider Selection */}
                                            <div className="space-y-2">
                                                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider">Preferred AI Provider</label>
                                                <select
                                                    value={aiProvider}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setAiProvider(val);
                                                        localStorage.setItem('ai_provider', val);
                                                    }}
                                                    className="w-full bg-gray-50 border border-gray-250 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669] font-bold text-gray-800 cursor-pointer"
                                                >
                                                    <option value="gemini">Google Gemini (Recommended - 3.5 Flash)</option>
                                                    <option value="groq">Groq AI (Ultra-fast - Llama 3.3 70B)</option>
                                                </select>
                                                <p className="text-[11px] text-gray-400 font-semibold leading-normal">
                                                    Choose Google Gemini for highly refined logic or Groq AI for blazing-fast inference speeds.
                                                </p>
                                            </div>

                                            {/* Gemini Key Config */}
                                            <div className="space-y-2 p-4 border border-gray-100 rounded-2xl bg-gray-50/30">
                                                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider">GEMINI_API_KEY</label>
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="password" 
                                                        placeholder="Enter Gemini API key (starts with AIza)..." 
                                                        value={geminiKeyInput}
                                                        onChange={(e) => {
                                                            const val = e.target.value.trim();
                                                            setGeminiKeyInput(val);
                                                            if (val) {
                                                                localStorage.setItem('GEMINI_API_KEY', val);
                                                            } else {
                                                                localStorage.removeItem('GEMINI_API_KEY');
                                                            }
                                                        }}
                                                        className="flex-1 bg-white border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669] font-mono text-gray-900 shadow-sm"
                                                    />
                                                </div>
                                                <p className="text-[11px] text-gray-400 leading-normal font-semibold">
                                                    Get a free key instantly from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-[#059669] hover:underline">Google AI Studio</a>.
                                                </p>
                                            </div>

                                            {/* Groq Key Config */}
                                            <div className="space-y-2 p-4 border border-gray-100 rounded-2xl bg-gray-50/30">
                                                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider">GROQ_API_KEY</label>
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="password" 
                                                        placeholder="Enter Groq API key (starts with gsk_)..." 
                                                        value={groqKeyInput}
                                                        onChange={(e) => {
                                                            const val = e.target.value.trim();
                                                            setGroqKeyInput(val);
                                                            if (val) {
                                                                localStorage.setItem('GROQ_API_KEY', val);
                                                            } else {
                                                                localStorage.removeItem('GROQ_API_KEY');
                                                            }
                                                        }}
                                                        className="flex-1 bg-white border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669] font-mono text-gray-900 shadow-sm"
                                                    />
                                                </div>
                                                <p className="text-[11px] text-gray-400 leading-normal font-semibold">
                                                    Get a key from <a href="https://console.groq.com/" target="_blank" rel="noreferrer" className="text-[#059669] hover:underline">Groq Console</a> to power your assistant with Llama 3.3.
                                                </p>
                                            </div>

                                            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3.5">
                                                <button
                                                    onClick={() => {
                                                        localStorage.removeItem('GEMINI_API_KEY');
                                                        localStorage.removeItem('GROQ_API_KEY');
                                                        localStorage.removeItem('ai_provider');
                                                        setGeminiKeyInput('');
                                                        setGroqKeyInput('');
                                                        setAiProvider('gemini');
                                                        window.location.reload();
                                                    }}
                                                    className="px-4 py-2.5 border border-red-200 hover:bg-red-50 text-red-500 text-xs font-black rounded-xl uppercase tracking-wider transition-all"
                                                >
                                                    Clear All Stored Keys
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        window.location.reload();
                                                    }}
                                                    className="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-black rounded-xl uppercase tracking-wider transition-all shadow"
                                                >
                                                    Apply & Reload
                                                </button>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            )}

                        </motion.div>
                    </AnimatePresence>

                </main>

            </div>

        </div>
    );
}
