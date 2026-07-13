import { motion } from 'framer-motion';

interface MascotProps {
    className?: string;
}

// Helper Leg component path or element so we don't have code duplication
// Drawn inside the SVGs

// ☕ Coffee Buddy Mascot - o/ waves hand!
export function CoffeeBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: 5 }}
            className="inline-block cursor-pointer relative"
        >
            <motion.svg
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Steam Trails */}
                <motion.path 
                    d="M38 18 C39 12, 35 8, 38 4" 
                    stroke="#D1A784" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    animate={{ y: [0, -3, 0], opacity: [0.6, 1, 0.6] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                />
                <motion.path 
                    d="M50 20 C51 14, 47 10, 50 6" 
                    stroke="#D1A784" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    animate={{ y: [2, -2, 2], opacity: [0.5, 0.9, 0.5] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                />
                <motion.path 
                    d="M62 21 C63 15, 59 11, 62 7" 
                    stroke="#D1A784" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    animate={{ y: [1, -4, 1], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2.0, ease: "easeInOut" }}
                />

                {/* Cup Body */}
                <rect x="25" y="30" width="50" height="46" rx="14" fill="#E6C5AC" stroke="#B38B6D" strokeWidth="3.5" />
                
                {/* Cup Handle */}
                <path d="M75 42 C83 42, 83 56, 75 56" stroke="#B38B6D" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                
                {/* Cute Eyes (Standard) */}
                <circle cx="41" cy="49" r="4" fill="#111827" />
                <circle cx="59" cy="49" r="4" fill="#111827" />
                
                {/* Blush */}
                <circle cx="35" cy="54" r="3" fill="#FB7185" opacity="0.8" />
                <circle cx="65" cy="54" r="3" fill="#FB7185" opacity="0.8" />
                
                {/* Smiling Mouth */}
                <path d="M46 56 Q50 60 54 56" stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Tiny Waving Arm (Left Arm waves o/) */}
                <motion.path
                    d="M25 50 Q12 45 10 32"
                    stroke="#B38B6D"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    animate={{ rotate: [0, -18, 5, -18, 0] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                    style={{ transformOrigin: "25px 50px" }}
                />
                
                {/* Right Arm hanging relaxed */}
                <path d="M75 50 Q81 55 83 62" stroke="#B38B6D" strokeWidth="3.5" strokeLinecap="round" fill="none" />

                {/* Cute Tiny Legs with little shoes */}
                {/* Left Leg */}
                <line x1="38" y1="76" x2="38" y2="85" stroke="#B38B6D" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M34 85 H40" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />

                {/* Right Leg */}
                <line x1="62" y1="76" x2="62" y2="85" stroke="#B38B6D" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M58 85 H64" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
            </motion.svg>
        </motion.div>
    );
}

// 🍕 Pizza Pal Mascot - Blinks!
export function PizzaPal({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, y: -4 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ rotate: [-2, 2, -2] }}
                transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Crust */}
                <path d="M20 70 Q50 82 80 70" stroke="#C2410C" strokeWidth="4" strokeLinecap="round" fill="#FDBA74" />
                
                {/* Cheese Slice */}
                <path d="M22 67 L50 14 L78 67 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="3.5" strokeLinejoin="round" />
                
                {/* Pepperonis */}
                <circle cx="36" cy="44" r="4.5" fill="#EF4444" />
                <circle cx="62" cy="46" r="3.5" fill="#EF4444" />
                <circle cx="48" cy="58" r="5" fill="#EF4444" />
                
                {/* Blinking Eyes */}
                <motion.ellipse
                    cx="41"
                    cy="51"
                    rx="4"
                    animate={{ ry: [4, 0.5, 4] }}
                    transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.08, 0.16, 1], ease: "easeInOut" }}
                    fill="#111827"
                />
                <motion.ellipse
                    cx="59"
                    cy="51"
                    rx="4"
                    animate={{ ry: [4, 0.5, 4] }}
                    transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.08, 0.16, 1], ease: "easeInOut" }}
                    fill="#111827"
                />

                {/* Blush */}
                <circle cx="35" cy="56" r="2.5" fill="#FB7185" opacity="0.8" />
                <circle cx="65" cy="56" r="2.5" fill="#FB7185" opacity="0.8" />
                
                {/* Smile */}
                <path d="M47 57 Q50 62 53 57" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                {/* Arms */}
                <path d="M24 55 Q16 60 14 66" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M76 55 Q84 60 86 66" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Tiny Cute Legs */}
                <line x1="40" y1="72" x2="36" y2="83" stroke="#CA8A04" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="34" cy="83" r="2.5" fill="#111827" />

                <line x1="60" y1="72" x2="64" y2="83" stroke="#CA8A04" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="66" cy="83" r="2.5" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 📚 Book Buddy Mascot - book opens and closes!
export function BookBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: -4 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ y: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Book Spines (Stack of books) */}
                {/* Bottom Book */}
                <rect x="20" y="60" width="60" height="13" rx="3" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" />
                <rect x="15" y="60" width="8" height="13" rx="2" fill="#EA580C" />
                
                {/* Middle Book (The buddy!) */}
                <motion.g
                    animate={{ scaleY: [1, 0.94, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    style={{ transformOrigin: "50px 58px" }}
                >
                    <rect x="23" y="40" width="54" height="18" rx="4" fill="#60A5FA" stroke="#2563EB" strokeWidth="2.5" />
                    <rect x="18" y="40" width="8" height="18" rx="2" fill="#2563EB" />
                    
                    {/* Ribbon bookmark hanging down */}
                    <path d="M47 58 L47 67 L51 64 L55 67 L55 58 Z" fill="#EF4444" />

                    {/* Cute Face on the cover */}
                    <circle cx="43" cy="49" r="3.5" fill="#111827" />
                    <circle cx="57" cy="49" r="3.5" fill="#111827" />
                    <path d="M48 53 Q50 56 52 53" stroke="#111827" strokeWidth="2" strokeLinecap="round" fill="none" />
                </motion.g>

                {/* Top Book - flapping cover pages! */}
                <motion.g
                    animate={{ rotate: [-2, 3, -2] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                    style={{ transformOrigin: "30px 33px" }}
                >
                    <rect x="28" y="25" width="44" height="14" rx="3" fill="#C084FC" stroke="#7E22CE" strokeWidth="2.2" />
                    <rect x="23" y="25" width="8" height="14" rx="2" fill="#7E22CE" />
                </motion.g>

                {/* Tiny Arms */}
                <path d="M23 48 C15 48, 15 53, 23 53" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M77 48 C85 48, 85 53, 77 53" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                {/* Tiny Cute Legs */}
                <line x1="40" y1="73" x2="40" y2="82" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
                <rect x="36" y="82" width="7" height="3.5" rx="1" fill="#111827" />

                <line x1="60" y1="73" x2="60" y2="82" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
                <rect x="57" y="82" width="7" height="3.5" rx="1" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 🚌 Bus Buddy Mascot - Bounces cartoonishly!
export function BusBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: 2 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Bouncing Bus Body */}
                <motion.g
                    animate={{ y: [0, -5, 0, -2, 0], scaleY: [1, 0.95, 1.02, 0.97, 1] }}
                    transition={{ repeat: Infinity, duration: 2.0, ease: "easeInOut" }}
                    style={{ transformOrigin: "50px 72px" }}
                >
                    {/* Main Yellow Bus Chassis */}
                    <rect x="18" y="24" width="64" height="44" rx="11" fill="#FBBF24" stroke="#D97706" strokeWidth="3.5" />
                    
                    {/* Bumper */}
                    <rect x="14" y="62" width="72" height="7" rx="3.5" fill="#1F2937" />
                    
                    {/* Cute Front Grille / Smile */}
                    <rect x="36" y="50" width="28" height="10" rx="3" fill="#E5E7EB" stroke="#1F2937" strokeWidth="2" />
                    <line x1="42" y1="55" x2="58" y2="55" stroke="#1F2937" strokeWidth="2" />

                    {/* Headlights (Happy Blinking eyes/glow) */}
                    <circle cx="28" cy="55" r="5.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <circle cx="72" cy="55" r="5.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                    <circle cx="28" cy="55" r="2.5" fill="#111827" />
                    <circle cx="72" cy="55" r="2.5" fill="#111827" />
                    
                    {/* Cute rosy blush under headlights */}
                    <circle cx="28" cy="61" r="2" fill="#FB7185" opacity="0.8" />
                    <circle cx="72" cy="61" r="2" fill="#FB7185" opacity="0.8" />

                    {/* Windshields / Windows */}
                    <rect x="23" y="30" width="15" height="14" rx="2.5" fill="#93C5FD" />
                    <rect x="42" y="30" width="15" height="14" rx="2.5" fill="#93C5FD" />
                    <rect x="61" y="30" width="15" height="14" rx="2.5" fill="#93C5FD" />
                    
                    {/* Little waving arm from side window */}
                    <motion.path 
                        d="M21 37 Q14 34 10 30" 
                        stroke="#D97706" 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                        fill="none" 
                        animate={{ rotate: [0, -15, 10, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        style={{ transformOrigin: "21px 37px" }}
                    />
                </motion.g>

                {/* Solid wheels (remain grounded/spin slightly) */}
                <g>
                    {/* Left Wheel */}
                    <circle cx="32" cy="72" r="9" fill="#111827" />
                    <circle cx="32" cy="72" r="4" fill="#9CA3AF" />
                    <line x1="28" y1="72" x2="36" y2="72" stroke="#111827" strokeWidth="2" />
                    
                    {/* Right Wheel */}
                    <circle cx="68" cy="72" r="9" fill="#111827" />
                    <circle cx="68" cy="72" r="4" fill="#9CA3AF" />
                    <line x1="64" y1="72" x2="72" y2="72" stroke="#111827" strokeWidth="2" />
                </g>
            </motion.svg>
        </motion.div>
    );
}

// 💰 Savings Coin Mascot - Continuous Horizontal 3D Spin!
export function SavingsCoin({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.2, y: -6 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <motion.g
                    animate={{ rotateY: [0, 360] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: "linear" }}
                    style={{ transformOrigin: "50px 50px", perspective: 400 }}
                >
                    {/* Main Gold Coin Body */}
                    <circle cx="50" cy="50" r="38" fill="#FBBF24" stroke="#D97706" strokeWidth="3.5" />
                    
                    {/* Inner dash border */}
                    <circle cx="50" cy="50" r="30" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="5 3" fill="none" />
                    
                    {/* Big ₹ Symbol */}
                    <text x="50" y="44" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="22" fill="#92400E" textAnchor="middle" dominantBaseline="middle">₹</text>
                    
                    {/* Eyes */}
                    <circle cx="41" cy="60" r="3.5" fill="#111827" />
                    <circle cx="59" cy="60" r="3.5" fill="#111827" />
                    
                    {/* Smile */}
                    <path d="M46 65 Q50 69 54 65" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    
                    {/* Blush */}
                    <circle cx="35" cy="64" r="2.5" fill="#FB7185" opacity="0.8" />
                    <circle cx="65" cy="64" r="2.5" fill="#FB7185" opacity="0.8" />

                    {/* Cute Side Arms */}
                    <path d="M12 48 Q6 42 10 34" stroke="#D97706" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <path d="M88 48 Q94 42 90 34" stroke="#D97706" strokeWidth="3" strokeLinecap="round" fill="none" />
                </motion.g>

                {/* Cute Legs below the coin (remain stationary relative to spin) */}
                <g>
                    <line x1="43" y1="87" x2="43" y2="93" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="41" cy="93" r="2" fill="#111827" />
                    
                    <line x1="57" y1="87" x2="57" y2="93" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="59" cy="93" r="2" fill="#111827" />
                </g>
            </motion.svg>
        </motion.div>
    );
}

// ⭐ Graduation Star Mascot - Shines and Pulses!
export function GraduationStar({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: 10 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Background Shimmer Stars */}
                <motion.path 
                    d="M15 15 L18 20 L23 21 L18 22 L15 27 L12 22 L7 21 L12 20 Z" 
                    fill="#FDE047" 
                    animate={{ scale: [0.5, 1, 0.5], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2.1 }}
                />
                <motion.path 
                    d="M85 20 L87 24 L91 25 L87 26 L85 30 L83 26 L79 25 L83 24 Z" 
                    fill="#FDE047" 
                    animate={{ scale: [1, 0.5, 1], opacity: [1, 0.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                />

                {/* Main Yellow Star */}
                <path d="M50 14 L62 38 L88 38 L67 54 L75 79 L50 63 L25 79 L33 54 L12 38 L38 38 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="3.5" strokeLinejoin="round" />
                
                {/* Cute Graduation Cap */}
                <path d="M28 23 L50 12 L72 23 L50 34 Z" fill="#1F2937" stroke="#111827" strokeWidth="1.5" />
                <rect x="42" y="27" width="16" height="8" fill="#1F2937" stroke="#111827" strokeWidth="1.5" />
                {/* Red Tassel */}
                <motion.path 
                    d="M50 23 L24 30 L24 37" 
                    stroke="#EF4444" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    fill="none" 
                    animate={{ rotate: [-2, 4, -2] }}
                    transition={{ repeat: Infinity, duration: 2.0 }}
                />
                <circle cx="24" cy="37" r="2.5" fill="#EF4444" />

                {/* Adorable Star Face */}
                <circle cx="42" cy="48" r="4" fill="#111827" />
                <circle cx="58" cy="48" r="4" fill="#111827" />
                <path d="M46 54 Q50 58 54 54" stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="36" cy="52" r="2" fill="#FB7185" opacity="0.8" />
                <circle cx="64" cy="52" r="2" fill="#FB7185" opacity="0.8" />

                {/* Cute Legs */}
                <line x1="42" y1="73" x2="38" y2="84" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
                <circle cx="36" cy="84" r="2.5" fill="#111827" />

                <line x1="58" y1="73" x2="62" y2="84" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
                <circle cx="64" cy="84" r="2.5" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 🎒 Backpack Buddy Mascot - Gentle Floating & Straps wiggle!
export function BackpackBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, y: -4 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2.7, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Upper Handle Loop */}
                <path d="M38 28 C38 18, 62 18, 62 28" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" fill="none" />

                {/* Main Backpack Body */}
                <rect x="25" y="28" width="50" height="52" rx="15" fill="#34D399" stroke="#059669" strokeWidth="3.5" />
                
                {/* Front Pocket */}
                <rect x="33" y="54" width="34" height="20" rx="5" fill="#6EE7B7" stroke="#059669" strokeWidth="2.5" />
                <path d="M33 54 H67" stroke="#059669" strokeWidth="2" />
                
                {/* Cute Zipper Pull */}
                <circle cx="38" cy="54" r="2" fill="#FBBF24" />

                {/* Adorable Face */}
                <circle cx="42" cy="42" r="4" fill="#111827" />
                <circle cx="58" cy="42" r="4" fill="#111827" />
                <path d="M46 47 Q50 51 54 47" stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="35" cy="46" r="2.5" fill="#FB7185" opacity="0.8" />
                <circle cx="65" cy="46" r="2.5" fill="#FB7185" opacity="0.8" />

                {/* Straps / Arms */}
                <path d="M25 45 Q16 48 18 56" stroke="#059669" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M75 45 Q84 48 82 56" stroke="#059669" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Cute Legs */}
                <line x1="40" y1="80" x2="40" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                <circle cx="38" cy="88" r="2.5" fill="#111827" />

                <line x1="60" y1="80" x2="60" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                <circle cx="62" cy="88" r="2.5" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 🎧 Entertainment Buddy Mascot - Pumping Beats & Music Bobbling!
export function EntertainmentBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ rotate: [-4, 4, -4], y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Music notes floating up */}
                <motion.path 
                    d="M15 32 Q12 25 18 20" 
                    stroke="#A78BFA" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    fill="none" 
                    animate={{ y: [0, -8, 0], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2.4 }}
                />
                <motion.path 
                    d="M85 30 Q88 23 82 18" 
                    stroke="#A78BFA" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    fill="none" 
                    animate={{ y: [2, -6, 2], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.9 }}
                />

                {/* Main Speaker/Cassette Face Body */}
                <rect x="25" y="32" width="50" height="46" rx="12" fill="#C084FC" stroke="#7E22CE" strokeWidth="3.5" />
                
                {/* Cute Big Headphones over the body */}
                <path d="M22 55 C22 24, 78 24, 78 55" stroke="#4C1D95" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                {/* Ear Cups */}
                <rect x="18" y="46" width="8" height="18" rx="4" fill="#4C1D95" />
                <rect x="74" y="46" width="8" height="18" rx="4" fill="#4C1D95" />

                {/* Adorable Face */}
                <circle cx="41" cy="49" r="4" fill="#111827" />
                <circle cx="59" cy="49" r="4" fill="#111827" />
                
                {/* Cheerful blushing cheeks */}
                <circle cx="34" cy="54" r="3" fill="#FB7185" opacity="0.8" />
                <circle cx="66" cy="54" r="3" fill="#FB7185" opacity="0.8" />
                
                {/* Dynamic Smile */}
                <path d="M46 55 Q50 60 54 55" stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Sound waves emitting from side */}
                <motion.path 
                    d="M10 55 Q5 50 10 45" 
                    stroke="#A78BFA" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    fill="none" 
                    animate={{ scale: [0.8, 1.3, 0.8] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                />
                <motion.path 
                    d="M90 55 Q95 50 90 45" 
                    stroke="#A78BFA" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    fill="none" 
                    animate={{ scale: [0.8, 1.3, 0.8] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                />

                {/* Tiny Legs */}
                <line x1="38" y1="78" x2="38" y2="86" stroke="#7E22CE" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="36" cy="86" r="2.5" fill="#111827" />

                <line x1="62" y1="78" x2="62" y2="86" stroke="#7E22CE" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="64" cy="86" r="2.5" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 🍔 Food Buddy Mascot - Bouncy delicious Hamburger helper!
export function FoodBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, y: -5 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 2.1, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Sesame Seed Bun Top */}
                <path d="M22 40 C22 20, 78 20, 78 40 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
                {/* Sesame seeds */}
                <ellipse cx="36" cy="30" rx="1.5" ry="0.8" fill="#FFF" transform="rotate(-15 36 30)" />
                <ellipse cx="50" cy="27" rx="1.5" ry="0.8" fill="#FFF" />
                <ellipse cx="64" cy="31" rx="1.5" ry="0.8" fill="#FFF" transform="rotate(15 64 31)" />

                {/* Melted Cheese layer */}
                <path d="M20 46 L80 46 L74 53 L62 48 L50 54 L38 48 L26 53 Z" fill="#FDE047" stroke="#D97706" strokeWidth="2" strokeLinejoin="round" />

                {/* Hamburger Patty */}
                <rect x="22" y="52" width="56" height="9" rx="4.5" fill="#78350F" />

                {/* Bottom Bun */}
                <path d="M22 61 C22 68, 78 68, 78 61 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />

                {/* Cute Face on Top Bun */}
                <circle cx="41" cy="36" r="3.5" fill="#111827" />
                <circle cx="59" cy="36" r="3.5" fill="#111827" />
                <path d="M47 39 Q50 42 53 39" stroke="#111827" strokeWidth="2" strokeLinecap="round" fill="none" />
                {/* Rosy Cheeks */}
                <circle cx="34" cy="39" r="2.5" fill="#FB7185" opacity="0.8" />
                <circle cx="66" cy="39" r="2.5" fill="#FB7185" opacity="0.8" />

                {/* Tiny Legs */}
                <line x1="38" y1="67" x2="35" y2="78" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
                <circle cx="33" cy="78" r="2.5" fill="#111827" />

                <line x1="62" y1="67" x2="65" y2="78" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
                <circle cx="67" cy="78" r="2.5" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 💳 Wallet Buddy Mascot - Smiling friendly card/wallet!
export function WalletBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: -4 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ rotate: [2, -2, 2], y: [0, -3, 0] }}
                transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Paper Bills sticking out */}
                <rect x="35" y="16" width="30" height="20" rx="3" fill="#10B981" stroke="#047857" strokeWidth="2" transform="rotate(-10 50 25)" />
                <text x="47" y="24" fontFamily="Inter, sans-serif" fontWeight="bold" fontSize="8" fill="#FFF" transform="rotate(-10 50 25)">₹</text>

                <rect x="42" y="18" width="28" height="18" rx="3" fill="#34D399" stroke="#047857" strokeWidth="2" transform="rotate(8 56 27)" />

                {/* Main Wallet fold */}
                <rect x="22" y="32" width="56" height="42" rx="9" fill="#0D9488" stroke="#0F766E" strokeWidth="3.5" />
                
                {/* Wallet flap & clasp */}
                <path d="M54 32 H78 V52 H54 Z" fill="#115E59" />
                <rect x="62" y="38" width="10" height="8" rx="2" fill="#FBBF24" />

                {/* Cute Face */}
                <circle cx="38" cy="48" r="3.5" fill="#111827" />
                <circle cx="52" cy="48" r="3.5" fill="#111827" />
                
                {/* Cheeks */}
                <circle cx="32" cy="52" r="2.5" fill="#FB7185" opacity="0.8" />
                <circle cx="58" cy="52" r="2.5" fill="#FB7185" opacity="0.8" />

                {/* Smiles */}
                <path d="M42 53 Q45 56 48 53" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                {/* Tiny arms */}
                <path d="M22 52 C15 52, 15 57, 22 57" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                
                {/* Tiny legs */}
                <line x1="38" y1="74" x2="38" y2="83" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
                <circle cx="36" cy="83" r="2" fill="#111827" />

                <line x1="62" y1="74" x2="62" y2="83" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
                <circle cx="64" cy="83" r="2" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

// 🐷 Piggy Bank Buddy Mascot - Cute pink piggy bank!
export function PiggyBankBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: 3 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ y: [0, -3, 0], scaleY: [1, 0.98, 1] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Curly Tail */}
                <path d="M22 55 Q14 55 16 48 T12 45" stroke="#F472B6" strokeWidth="3.5" strokeLinecap="round" fill="none" />

                {/* Main Piggy Body */}
                <rect x="24" y="28" width="54" height="44" rx="20" fill="#F472B6" stroke="#DB2777" strokeWidth="3.5" />
                
                {/* Pig Ears */}
                {/* Left Ear */}
                <path d="M34 29 L28 16 Q36 18 40 29 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="3" strokeLinejoin="round" />
                {/* Right Ear */}
                <path d="M64 29 L70 16 Q62 18 58 29 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="3" strokeLinejoin="round" />

                {/* Pig Snout/Nose */}
                <rect x="42" y="48" width="16" height="12" rx="6" fill="#F472B6" stroke="#DB2777" strokeWidth="3" />
                {/* Snout nostrils */}
                <circle cx="47" cy="54" r="1.5" fill="#DB2777" />
                <circle cx="53" cy="54" r="1.5" fill="#DB2777" />

                {/* Adorable Eyes */}
                <circle cx="38" cy="40" r="4" fill="#111827" />
                <circle cx="62" cy="40" r="4" fill="#111827" />
                {/* Eye highlights */}
                <circle cx="36.5" cy="38.5" r="1" fill="#FFF" />
                <circle cx="60.5" cy="38.5" r="1" fill="#FFF" />

                {/* Cute Cheeks */}
                <circle cx="31" cy="46" r="3" fill="#FB7185" opacity="0.8" />
                <circle cx="69" cy="46" r="3" fill="#FB7185" opacity="0.8" />

                {/* Tiny Cute Feet */}
                {/* Front Left Foot */}
                <rect x="32" y="70" width="8" height="12" rx="3" fill="#DB2777" />
                {/* Front Right Foot */}
                <rect x="42" y="70" width="8" height="12" rx="3" fill="#DB2777" />
                {/* Back Left Foot */}
                <rect x="52" y="70" width="8" height="12" rx="3" fill="#DB2777" />
                {/* Back Right Foot */}
                <rect x="62" y="70" width="8" height="12" rx="3" fill="#DB2777" />
            </motion.svg>
        </motion.div>
    );
}

// 📱 Phone Buddy Mascot - Checkmark screen with cute face!
export function PhoneBuddy({ className = "w-16 h-16" }: MascotProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.15, rotate: -3 }}
            className="inline-block cursor-pointer"
        >
            <motion.svg
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                className={className}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Main Phone Body */}
                <rect x="30" y="20" width="40" height="60" rx="10" fill="#34D399" stroke="#059669" strokeWidth="3.5" />
                
                {/* Inner Screen */}
                <rect x="34" y="24" width="32" height="46" rx="6" fill="#FFF" />
                
                {/* Home indicator bar */}
                <line x1="44" y1="74" x2="56" y2="74" stroke="#059669" strokeWidth="3" strokeLinecap="round" />

                {/* Camera notch */}
                <rect x="46" y="21" width="8" height="2" rx="1" fill="#059669" />

                {/* Big Green Checkmark on the Screen */}
                <circle cx="50" cy="40" r="10" fill="#E0F2FE" />
                <path d="M46 40 L49 43 L55 37" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />

                {/* Cute Eyes below checkmark */}
                <circle cx="43" cy="56" r="3" fill="#111827" />
                <circle cx="57" cy="56" r="3" fill="#111827" />
                
                {/* Rosy Cheeks */}
                <circle cx="38" cy="59" r="2" fill="#FB7185" opacity="0.8" />
                <circle cx="62" cy="59" r="2" fill="#FB7185" opacity="0.8" />

                {/* Smile */}
                <path d="M47 60 Q50 63 53 60" stroke="#111827" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Cute Arms */}
                {/* Left Arm waving */}
                <motion.path
                    d="M30 45 Q20 40 18 32"
                    stroke="#059669"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    animate={{ rotate: [0, -15, 10, -15, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                    style={{ transformOrigin: "30px 45px" }}
                />
                {/* Right Arm hanging */}
                <path d="M70 45 Q78 50 80 58" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" fill="none" />

                {/* Cute Legs */}
                <line x1="42" y1="80" x2="42" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                <circle cx="40" cy="88" r="2" fill="#111827" />

                <line x1="58" y1="80" x2="58" y2="88" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
                <circle cx="60" cy="88" r="2" fill="#111827" />
            </motion.svg>
        </motion.div>
    );
}

