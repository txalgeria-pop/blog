import { Sprout, Trees, Leaf, Maximize2, Minimize2, Send, Sparkles, Bot, Sun, Moon, Plus, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- Types ---
type Article = {
    id: number;
    status: 'seed' | 'growing' | 'evergreen';
    category?: string;
    date?: string;
    title?: string;
    content?: string;
    excerpt?: string;
    image?: boolean;
    special?: string;
    details?: string[];
    tags?: string[];
    related?: string[];
    author?: string;
    type?: string;
};

// --- Main App Component ---
export default function App() {
    const [mounted, setMounted] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [focusedCard, setFocusedCard] = useState<number | null>(null);
    const [isDark, setIsDark] = useState(true);

    // CMS State
    const [posts, setPosts] = useState<Article[]>([]);
    const [activeFilter, setActiveFilter] = useState<string>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPost, setNewPost] = useState({ title: '', type: 'note', content: '', adminKey: '' });
    const [isSaving, setIsSaving] = useState(false);

    // Mount Effect
    useEffect(() => {
        setMounted(true);
        const handleScroll = () => {
            const totalScroll = document.documentElement.scrollTop;
            const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scroll = `${totalScroll / windowHeight}`;
            setScrollProgress(Number(scroll));
        }
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Theme Logic
    const toggleTheme = () => setIsDark(!isDark);

    useEffect(() => {
        const root = document.documentElement;
        if (isDark) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [isDark]);

    // Fetch Content
    const fetchContent = async () => {
        try {
            const res = await fetch('/.netlify/functions/get-content');
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setPosts(data);
                } else {
                    setPosts(defaultArticles);
                }
            } else {
                setPosts(defaultArticles);
            }
        } catch (e) {
            setPosts(defaultArticles);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    // Save Post
    const handleSavePost = async () => {
        if (!newPost.content || !newPost.adminKey) {
            alert("الرجاء إدخال المحتوى ورمز الأمان");
            return;
        }
        setIsSaving(true);
        try {
            const res = await fetch('/.netlify/functions/save-post', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newPost)
            });

            if (!res.ok) {
                const err = await res.json();
                alert(`خطأ: ${err.error || 'فشل الحفظ'}`);
                setIsSaving(false);
                return;
            }

            setIsModalOpen(false);
            setNewPost({ title: '', type: 'note', content: '', adminKey: '' });
            fetchContent();
        } catch (e) {
            alert("حدث خطأ في الاتصال");
        } finally {
            setIsSaving(false);
        }
    };

    // Default Fallback Data
    const defaultArticles: Article[] = [
        {
            id: 1,
            status: 'evergreen',
            category: 'مقال عميق',
            date: '03 فبراير 2026',
            title: 'نهاية الإنترنت كما نعرفه',
            excerpt: 'الشبكة العنكبوتية تتحول من مكتبة ضخمة إلى مول تجاري مزدحم.',
            image: true,
            tags: ['ويب3', 'مستقبل'],
        }
    ];

    const handleFocus = (id: number) => {
        setFocusedCard(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleExitFocus = () => {
        setFocusedCard(null);
    };

    const categories = [
        { id: 'all', label: 'الكل', emoji: '🌟' },
        { id: 'note', label: 'مذكراتي', emoji: '📝' },
        { id: 'article', label: 'مقالات', emoji: '📖' },
        { id: 'tweet', label: 'تويتات', emoji: '🐦' },
        { id: 'link', label: 'روابط', emoji: '🔗' },
    ];

    return (
        <div className={`min-h-screen transition-colors duration-500 font-sans relative overflow-x-hidden ${isDark ? 'bg-[#000000] text-[#E5E5E5]' : 'bg-[#FDFCFB] text-[#4A4A4A]'}`}>

            {/* Particle Background */}
            {mounted && <ParticleBackground isDark={isDark} />}

            {/* Reading Progress Bar */}
            <div className="fixed top-0 left-0 h-1 bg-gradient-to-r from-green-400 to-blue-500 z-[60] transition-all duration-100 ease-out" style={{ width: `${scrollProgress * 100}%` }} />

            {/* Top Navigation */}
            <nav className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 h-20 bg-opacity-60 backdrop-blur-xl ${isDark ? 'border-white/5 bg-black/60' : 'border-black/5 bg-white/60'} ${focusedCard ? '-translate-y-full' : 'translate-y-0'}`}>
                <div className="max-w-[1400px] mx-auto px-6 h-full flex items-center justify-between gap-8">

                    <div className="flex items-center gap-4">
                        <span className={`font-heading text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>الحديقة<span className="text-green-500/80">.</span></span>
                    </div>

                    <div className="flex-1 flex items-center justify-center gap-2 md:gap-4 hidden md:flex">
                        {categories.map(cat => (
                            <NavButton
                                key={cat.id}
                                label={cat.label}
                                emoji={cat.emoji}
                                isDark={isDark}
                                active={activeFilter === cat.id}
                                onClick={() => setActiveFilter(cat.id)}
                            />
                        ))}
                    </div>

                    <button
                        onClick={toggleTheme}
                        className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-500 ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/10 hover:bg-black/10'}`}
                    >
                        {isDark ? <Moon size={18} className="text-blue-300" /> : <Sun size={18} className="text-orange-400" />}
                    </button>
                </div>
            </nav>

            {/* Focus Mode Overlay/Button */}
            <AnimatePresence>
                {focusedCard && (
                    <motion.button
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        onClick={handleExitFocus}
                        className={`fixed top-6 right-6 z-[70] flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-md transition-all text-sm font-bold shadow-lg ${isDark ? 'bg-white/10 border-white/10 hover:bg-white/20' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}
                    >
                        <Minimize2 size={16} />
                        <span>خروج من التركيز</span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Main Layout Grid */}
            <div className={`max-w-[1400px] mx-auto px-6 pt-32 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 transition-all duration-500 relative z-10 ${focusedCard ? 'pt-20' : ''}`}>

                {/* Chatbot Sidebar */}
                <aside className={`lg:col-span-3 hidden lg:block sticky top-32 h-[calc(100vh-160px)] transition-all duration-500 ${focusedCard ? 'opacity-0 translate-x-10 pointer-events-none absolute' : 'opacity-100 translate-x-0'}`}>
                    <ChatInterface isDark={isDark} />
                </aside>

                {/* Main Content */}
                <main className={`transition-all duration-500 ${focusedCard ? 'lg:col-span-8 lg:col-start-3' : 'lg:col-span-9'}`}>

                    <div className={`${focusedCard ? 'flex flex-col' : 'columns-1 md:columns-2 gap-6 space-y-6'}`}>

                        {posts
                            .filter(p => activeFilter === 'all' || p.type === activeFilter)
                            .map((item, index) => {
                                if (focusedCard && focusedCard !== item.id) return null;

                                return (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                    >
                                        <Card
                                            status={item.status}
                                            onFocus={() => handleFocus(item.id)}
                                            isFocused={focusedCard === item.id}
                                            isDark={isDark}
                                        >
                                            <CardHeader status={item.status} date={item.date || 'الآن'} category={item.category || item.type || 'عام'} isDark={isDark} />

                                            {item.title && (
                                                <h2 className={`font-heading font-bold mb-4 leading-snug ${focusedCard ? 'text-4xl mt-4' : 'text-2xl mt-3'}`}>
                                                    {item.title}
                                                </h2>
                                            )}

                                            <p className={`font-medium leading-loose opacity-90 ${focusedCard ? 'text-2xl' : 'text-lg'}`}>
                                                {item.content || item.excerpt}
                                            </p>

                                            {item.image && (
                                                <div className={`w-full rounded-lg mb-6 border relative overflow-hidden group ${isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} ${focusedCard ? 'aspect-[21/9]' : 'aspect-video'}`}>
                                                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            )}

                                            <div className="flex flex-wrap gap-2 mt-4 items-center justify-between">
                                                {item.tags && <TagsList tags={item.tags} isDark={isDark} />}
                                            </div>
                                        </Card>
                                    </motion.div>
                                )
                            })}

                    </div>

                </main>
            </div>

            {/* Floating Action Button (CMS) */}
            {!focusedCard && (
                <button
                    onClick={() => setIsModalOpen(true)}
                    className={`fixed bottom-8 left-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 z-[50] ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}
                >
                    <Plus size={24} />
                </button>
            )}

            {/* New Post Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-lg rounded-2xl p-6 shadow-2xl ${isDark ? 'bg-[#111] border border-white/10' : 'bg-white border border-black/10'}`}
                        >
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-4 left-4 opacity-50 hover:opacity-100"
                            >
                                <X size={20} />
                            </button>

                            <h3 className="font-heading font-bold text-xl mb-6">تدوينة جديدة</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs opacity-50 mb-1">العنوان (اختياري)</label>
                                    <input
                                        type="text"
                                        value={newPost.title}
                                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                                        className={`w-full p-3 rounded-lg border bg-transparent outline-none focus:border-green-500 transition-colors ${isDark ? 'border-white/10' : 'border-black/10'}`}
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-xs opacity-50 mb-1">النوع</label>
                                        <select
                                            value={newPost.type}
                                            onChange={(e) => setNewPost({ ...newPost, type: e.target.value })}
                                            className={`w-full p-3 rounded-lg border bg-transparent outline-none ${isDark ? 'border-white/10 bg-[#111]' : 'border-black/10 bg-white'}`}
                                        >
                                            <option value="note">مذكراتي 📝</option>
                                            <option value="article">مقالات 📖</option>
                                            <option value="tweet">تويتات 🐦</option>
                                            <option value="link">روابط 🔗</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs opacity-50 mb-1">المحتوى</label>
                                    <textarea
                                        value={newPost.content}
                                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                                        rows={5}
                                        className={`w-full p-3 rounded-lg border bg-transparent outline-none focus:border-green-500 transition-colors ${isDark ? 'border-white/10' : 'border-black/10'}`}
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-xs opacity-50 mb-1 text-red-400">رمز الأمان (Secret Key)</label>
                                    <input
                                        type="password"
                                        value={newPost.adminKey}
                                        onChange={(e) => setNewPost({ ...newPost, adminKey: e.target.value })}
                                        placeholder="أدخل الرمز السري للحفظ"
                                        className={`w-full p-3 rounded-lg border bg-transparent outline-none focus:border-red-500 transition-colors ${isDark ? 'border-white/10' : 'border-black/10'}`}
                                    />
                                </div>

                                <button
                                    onClick={handleSavePost}
                                    disabled={isSaving || !newPost.content || !newPost.adminKey}
                                    className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? <span className="animate-pulse">جاري الحفظ...</span> : <Send size={18} />}
                                    <span>حفظ في الحديقة</span>
                                </button>
                            </div>

                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
}

// --- Particle Background Component ---
function ParticleBackground({ isDark }: { isDark: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const particles: { x: number, y: number, vx: number, vy: number, size: number, alpha: number }[] = [];
        const particleCount = 60;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2.5 + 0.5,
                alpha: Math.random() * 0.5 + 0.2
            });
        }

        let animationFrameId: number;

        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = isDark ? `rgba(255, 255, 255, ${p.alpha * 0.3})` : `rgba(0, 0, 0, ${p.alpha * 0.15})`;
                ctx.fill();
            });

            animationFrameId = requestAnimationFrame(animate);
        }

        animate();

        const handleResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, [isDark]);

    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-80" />
}

// --- Components ---

function NavButton({ label, emoji, isDark, active, onClick }: { label: string, emoji: string, isDark: boolean, active: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 group font-sans text-sm font-medium ${active
                ? (isDark ? 'bg-white/10 text-white opacity-100 ring-1 ring-white/20' : 'bg-black/5 text-black opacity-100 ring-1 ring-black/10')
                : 'opacity-50 hover:opacity-100'
                } ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
        >
            <span className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>{emoji}</span>
            <span>{label}</span>
        </button>
    )
}

function ChatInterface({ isDark }: { isDark: boolean }) {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'أهلاً بك في الحديقة الرقمية. أنا "البستاني"، مساعدك الذكي لاستكشاف الأفكار هنا.' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Save User Message to DB
        fetch('/.netlify/functions/save-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userMsg)
        }).catch(err => console.error("Chat save error:", err));


        setTimeout(() => {
            const aiMsg = { role: 'assistant', content: 'هذا رد تجريبي يحاكي نموذج Gemini. في النسخة النهائية، سيتم ربط هذا النص بواجهة API الحقيقية لتحليل محتوى الحديقة والإجابة بناءً عليه.' };
            setMessages(prev => [...prev, aiMsg]);
            setIsTyping(false);
        }, 2000);
    };

    return (
        <div className={`h-full flex flex-col backdrop-blur-2xl rounded-2xl border overflow-hidden shadow-2xl relative transition-all duration-500 ${isDark ? 'bg-white/5 border-white/5' : 'bg-white/40 border-black/5'}`}>

            <div className={`p-4 border-b flex items-center gap-3 ${isDark ? 'border-white/5 bg-white/5' : 'border-black/5 bg-white/50'}`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg relative">
                    <Bot size={18} className="text-white" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full animate-pulse"></span>
                </div>
                <div>
                    <h3 className="font-heading font-bold text-sm">البستاني الذكي</h3>
                    <div className="flex items-center gap-1.5 opacity-60">
                        <span className="text-[10px] font-medium">متصل الآن</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {messages.map((msg, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-[85%] px-5 py-4 text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                            ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-2xl rounded-tr-sm'
                            : `rounded-2xl rounded-tl-sm backdrop-blur-md ${isDark ? 'bg-white/10 text-white/90 border border-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'bg-white/60 text-gray-800 border border-black/5'}`
                            }`}>
                            {msg.content}
                        </div>
                    </motion.div>
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className={`px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
                            <span className="w-1.5 h-1.5 opacity-50 rounded-full animate-bounce bg-current" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-1.5 h-1.5 opacity-50 rounded-full animate-bounce bg-current" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-1.5 h-1.5 opacity-50 rounded-full animate-bounce bg-current" style={{ animationDelay: '300ms' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className={`p-4 border-t ${isDark ? 'bg-black/20 border-white/5' : 'bg-white/50 border-black/5'}`}>
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className={`relative flex items-center gap-2 border rounded-xl px-4 py-3 transition-colors ${isDark ? 'bg-black/50 border-white/10 focus-within:border-white/20' : 'bg-white border-black/10 focus-within:border-black/20'}`}>
                        <Sparkles size={16} className="opacity-40" />
                        <input
                            type="text"
                            className="flex-1 bg-transparent border-none outline-none text-sm h-full font-sans placeholder-opacity-40"
                            placeholder="اسأل البستاني..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className={`p-2 rounded-lg transition-all active:scale-95 disabled:opacity-30 ${input.trim() ? 'text-indigo-500 hover:bg-indigo-500/10' : 'opacity-40'}`}
                        >
                            <Send size={16} className={input.trim() ? "fill-current" : ""} />
                        </button>
                    </div>
                </div>
            </div>

        </div>
    )
}

function Card({ children, status, onFocus, isFocused, isDark }: { children: React.ReactNode, status: 'seed' | 'growing' | 'evergreen', onFocus: () => void, isFocused: boolean, isDark: boolean }) {
    return (
        <article
            className={`break-inside-avoid relative rounded-xl border backdrop-blur-sm transition-all duration-300 overflow-hidden group mb-6 hover:-translate-y-1 hover:shadow-2xl ${isFocused ? 'min-h-[80vh] border-transparent' : ''} ${isDark ? 'bg-[#050505]/80 border-white/5 hover:border-white/20 hover:shadow-white/5' : 'bg-white/60 border-black/5 hover:border-black/10 hover:shadow-black/5'}`}
        >

            <div className={`absolute top-0 right-0 left-0 h-[2px] opacity-70 ${status === 'seed' ? 'bg-yellow-500' :
                status === 'growing' ? 'bg-green-500' :
                    'bg-blue-500'
                }`} />

            <div className={`p-6 md:p-8 ${isFocused ? 'max-w-3xl mx-auto py-12' : ''}`}>
                {children}
            </div>

            {!isFocused && (
                <button
                    onClick={(e) => { e.stopPropagation(); onFocus(); }}
                    className={`absolute top-4 left-4 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 ${isDark ? 'bg-white/5 hover:bg-white/10 text-white/60' : 'bg-black/5 hover:bg-black/10 text-black/60'}`}
                    title="وضع التركيز"
                >
                    <Maximize2 size={16} />
                </button>
            )}
        </article>
    )
}

function CardHeader({ status, date, category, isDark }: { status: 'seed' | 'growing' | 'evergreen', date: string, category: string, isDark: boolean }) {
    const statusConfig = {
        seed: { icon: Sprout, color: 'text-yellow-500', label: 'بذرة' },
        growing: { icon: Leaf, color: 'text-green-500', label: 'تنمو' },
        evergreen: { icon: Trees, color: 'text-blue-500', label: 'مكتملة' },
    }
    const Config = statusConfig[status];

    return (
        <div className="flex items-center justify-between mb-2 text-[11px] font-heading font-bold uppercase tracking-wider">
            <div className={`flex items-center gap-2 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
                <span className={Config.color}>{category}</span>
                <span className={`w-1 h-1 rounded-full ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
                <span>{date}</span>
            </div>
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded border ${isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} ${Config.color}`}>
                <Config.icon size={12} />
                <span>{Config.label}</span>
            </div>
        </div>
    )
}

function TagsList({ tags, isDark }: { tags: string[], isDark: boolean }) {
    return (
        <div className="flex gap-2 flex-wrap">
            {tags.map(tag => (
                <span key={tag} className={`text-[10px] px-2 py-1 rounded-full border font-heading ${isDark ? 'bg-white/5 text-white/40 border-white/5' : 'bg-black/5 text-black/50 border-black/5'}`}>
                    {tag}
                </span>
            ))}
        </div>
    )
}
