import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { API_CONFIG } from '../config/api';

const responses: { [key: string]: string } = {
    // General
    "hello": "Hello! I'm your Job Master assistant. How can I help you today?",
    "hi": "Hi there! Looking for jobs or competitions? I'm here to guide you.",
    "hey": "Hey! How can I assist you with your career journey today?",
    "help": "I can help you find jobs, competitions, certifications, and more. What are you looking for?",
    "who are you": "I am the Job Master AI Assistant, designed to help students find the best opportunities.",
    "what can you do": "I can help you navigate the portal, find relevant jobs, suggest competitions, and answer questions about certifications.",
    "thanks": "You're very welcome! Let me know if you need anything else.",
    "thank you": "Happy to help! Good luck with your applications.",
    "bye": "Goodbye! Have a great day and keep exploring opportunities.",

    // Jobs
    "jobs": "We have various job openings! You can filter them by type (Full-time, Internship, Part-time) or location (Remote, On-site).",
    "apply job": "To apply for a job, click on the 'View Details' button on any job card, then follow the 'Apply Now' link.",
    "internship": "Looking for internships? Check the Jobs tab and use the 'Internship' filter to see all current openings.",
    "full time": "We have many full-time positions available. Use the 'Full-time' filter in the Jobs category.",
    "part time": "You can find part-time roles by selecting 'Part-time' in the job type filter.",
    "remote": "Yes! We have remote jobs. Use the 'Remote' option in the location filter to see them.",
    "track applications": "Go to the 'Applied Jobs' section in your profile menu to track the status of your applications.",
    "salary": "Salary details are often listed in the job description or can be discussed during the interview process.",

    // Competitions
    "competitions": "Competitions are a great way to showcase your skills! We have hackathons, ideathons, and more in the 'Competitions' tab.",
    "hackathon": "Check the Competitions tab for current hackathons. They are excellent for building your portfolio.",
    "ideathon": "Ideathons are listed under the Competitions tab. Perfect for creative thinkers!",
    "register competition": "Click on a competition card to see the 'Register Now' link and further details.",
    "prizes": "Most competitions offer exciting prizes, certificates, or even job interviews! Check individual listings for details.",

    // Certifications
    "certifications": "Boost your resume with certifications! Browse through technical and professional courses in the 'Certifications' tab.",
    "courses": "We list various certifications from providers like Google, Microsoft, and specialized industry leaders.",
    "technical certs": "Find technical certifications in the Certifications tab by filtering for 'Technical' type.",
    "professional certs": "Look for 'Professional' or 'Industry' certifications to enhance your career profile.",

    // Resume Maker
    "resume": "Check out our 'Resume Maker' in the side menu! It opens a specialized tool to help you build a professional resume.",
    "cv": "Need a CV? Our Resume Maker (found in the side menu) is perfect for creating a clean, professional profile.",
    "resume maker link": "You can access the Resume Maker by clicking the 'Resume Maker' tab in the side menu.",

    // Problem Statements
    "problem": "Problem Statements are real-world challenges posted by organizations. You can find them in the 'Problem Statements' tab.",
    "stats": "Problem Statements allow you to solve actual industry problems and get noticed by recruiters.",

    // Events
    "events": "Stay updated with the latest webinars, workshops, and meetups in the 'Events' tab.",
    "webinar": "We often list career webinars and technical workshops under the Events section.",

    // Account / Settings
    "profile": "You can update your profile information in the 'Settings' section accessible from the top navbar.",
    "password": "To change your password, go to Settings and look for the 'Security' or 'Reset Password' section.",
    "logout": "You can log out by clicking your profile icon in the navbar and selecting 'Sign Out'.",
    "settings": "Settings allow you to customize your experience, manage notifications, and update your information.",

    // Navigation
    "menu": "The side menu helps you switch between Jobs, Competitions, Certifications, and Events quickly.",
    "tabs": "Use the navigation tabs at the top of the categories to filter what you're looking for.",
    "dashboard": "Your dashboard gives you a personalized view of all available opportunities.",

    // Specific inquiries
    "deadline": "Always keep an eye on the deadline listed on each card. It's important to apply before the date passes!",
    "location": "Opportunities can be Remote or On-site. Check the specific location tag on the job or event card.",
    "company": "We partner with top companies to bring you verified opportunities. Click any card to learn more about the organization.",
    "experience": "Some jobs require experience while others are entry-level (Internships). Check the job description for requirements.",
    "skills": "Make sure to match your skills with those listed in the job description to increase your chances of success.",

    // Support
    "support": "If you encounter any issues, please contact our support team at support@jobmaster.com.",
    "contact": "You can reach us through the support email or by visiting our 'Contact Us' page if available.",
    "error": "If you see an error, try refreshing the page. If it persists, reach out to our technical team.",

    // About
    "website": "Job Master is a comprehensive platform for students to find jobs, competitions, and grow their careers.",
    "platform": "This platform connects talented students with industry-leading organizations through multiple channels.",

    // Random / Interaction
    "cool": "Thanks! We try hard to make this the best platform for students.",
    "awesome": "Great to hear! I'm glad you're enjoying the experience.",
    "good job": "Thank you! Our team is dedicated to your career success.",
    "who made this": "Job Master was built by a team of dedicated developers aiming to bridge the gap between students and industry.",
    "how it works": "We aggregate the best career opportunities and present them to you in an easy-to-navigate dashboard.",
    "what's new": "We're constantly adding new jobs and competitions. Check the dashboard daily for updates!",
    "mobile app": "Currently, we are a web-based platform fully optimized for mobile browsers.",
    "privacy": "We take your privacy seriously. Check our Privacy Policy in the footer for more details.",
    "security": "Our platform uses industry-standard security measures to keep your data safe.",
    "notifications": "You can manage your notification preferences in the Settings menu.",
    "language": "Currently, Job Master is available in English.",
    "cost": "Our platform is free for students! Some external certifications might have their own costs.",
    "feedback": "We love feedback! Please share your thoughts with us via the contact section.",
    "industry": "We cover various industries including Tech, Marketing, Design, Finance, and more.",
    "recommend": "The best way to start is by exploring the 'Jobs' or 'Competitions' tab based on your interest.",
    "career": "Your career is important! Use the tools here to build a strong foundation.",
    "learning": "Check the Certifications tab for continuous learning opportunities.",
    "networking": "The Events tab is great for networking with professionals and other students.",
    "interview": "Prepare for interviews by researching the companies listed in our job postings.",
    "portfolio": "Hackathons under the Competitions tab are perfect for building your technical portfolio.",
    "salary range": "Salary varies by role and region. Most listings have details in the full description.",
    "benefits": "Some job postings list benefits like health insurance, flexible hours, and more.",
    "remote work": "Remote work is highly available! Filter jobs by 'Remote' to see current options.",
    "office": "On-site jobs provide a great collaborative environment. Look for 'On-site' in the filters.",
    "startup": "We have many startup opportunities that offer great growth potential.",
    "big tech": "Yes, we often list roles from major tech companies as well.",
    "scholarship": "Check the Certifications and Events tabs occasionally for scholarship-related opportunities.",
    "membership": "No membership fee is required. Simply create an account and start exploring!",
    "verification": "All postings on Job Master are verified by our team for authenticity.",
    "trust": "Your trust is our priority. We only list verified and reputable organizations.",
    "updates": "We update our listings every few hours to ensure you have the latest information.",
    "trending": "Hackathons and Remote Internships are currently trending among our users.",
    "popular": "The Resume Maker and Jobs section are the most popular features right now.",
    "dark mode": "You can toggle between Dark and Light mode in the Settings or via the theme switch if available.",
    "accessibility": "We strive to make our platform accessible to everyone. Let us know if we can improve.",
    "tips": "Try searching with specific skills like 'React' or 'Python' to find the most relevant roles.",
    "advice": "Keep your resume updated and apply early for the best chance of success.",
    "roadmap": "We're planning new features like AI-based job matching soon! Stay tuned.",
    "history": "You can see your browsing history and saved items in your personal dashboard.",
    "saved": "Use the 'Save' feature on cards to keep track of items you're interested in.",
    "applicants": "For recruiters, the 'Applicants' tab in the faculty dashboard shows all student profiles.",
    "faculty": "Faculty members have a specialized dashboard to manage posts and track student progress.",
    "admin": "Admin users can manage the entire platform and verify new listings.",
    "search": "Use the search bar at the top of each category to find specific keywords.",
    "filter": "The filter sidebar or dropdowns help you narrow down exactly what you need.",
    "sort": "You can sort items by date, relevance, or deadline in most categories.",
    "success": "Many students have found their dream roles through Job Master!",
    "fail": "If a link doesn't work, please report it to support@jobmaster.com.",
    "feature": "Which feature are you interested in? Jobs, Competitions, or the Resume Maker?",
    "how to use": "Simply pick a category from the side menu, browse the cards, and click to explore more!",
    "guide": "A quick guide: Browse -> Filter -> View Details -> Apply/Register!",
    "link": "All 'Apply' or 'Register' links are verified and safe to use.",
    "website color": "Our theme uses a clean cream background with bold blue and gold accents.",
    "theme": "The website theme is designed for high readability and a professional feel.",
    "blue": "Blue is our primary action color, used for buttons and key links.",
    "gold": "Gold/Yellow is used to highlight counts and important status indicators.",
    "font": "We use 'Open Sans' for a modern and accessible reading experience.",
    "mobile": "The platform is fully responsive and works great on any mobile device.",
    "tablet": "Yes, Job Master is optimized for tablet layouts as well.",
    "desktop": "For the best experience while building a resume, we recommend using a desktop browser.",
    "ai": "I'm the built-in AI assistant here to make your experience smoother.",
    "bot": "Yes, I'm a friendly bot ready to answer your questions 24/7!",
    "chat": "Feel free to chat with me anytime you have a question about the platform."
};

const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [aiProvider, setAiProvider] = useState<'gemini' | 'fallback'>('gemini');
    const [chatHistory, setChatHistory] = useState([
        { role: 'assistant', text: 'Hello! I am Job Master AI (powered by Gemini). Ask me anything about jobs, ATS resume tips, verifying job links, or competitions!' }
    ]);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, isTyping]);

    const getResponse = (input: string) => {
        const lowInput = input.toLowerCase();

        // Check for keyword matches
        for (const key in responses) {
            if (lowInput.includes(key)) {
                return responses[key];
            }
        }

        return "I'm not exactly sure about that. Try asking about 'jobs', 'competitions', 'ATS Analyzer', 'Job Scanner', or 'how it works'.";
    };

    const handleSend = async () => {
        if (!message.trim() || isTyping) return;

        const currentInput = message.trim();
        const userMessage = { role: 'user', text: currentInput };
        const newHistory = [...chatHistory, userMessage];
        setChatHistory(newHistory);
        setMessage('');
        setIsTyping(true);

        try {
            const res = await fetch(`${API_CONFIG.BASE_URL}/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: currentInput,
                    history: newHistory.slice(-4).map((m) => ({
                        sender: m.role === 'user' ? 'user' : 'assistant',
                        text: m.text,
                    })),
                    promptVersion: 'v2_optimized',
                }),
            });

            const data = await res.json();
            if (res.ok && data.success && data.reply) {
                setAiProvider('gemini');
                setChatHistory(prev => [...prev, { role: 'assistant', text: data.reply }]);
            } else {
                setAiProvider('fallback');
                setChatHistory(prev => [...prev, { role: 'assistant', text: getResponse(currentInput) }]);
            }
        } catch {
            setAiProvider('fallback');
            setChatHistory(prev => [...prev, { role: 'assistant', text: getResponse(currentInput) }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999]">
            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
                        className="mb-4 w-80 sm:w-96 bg-[#fffff9] dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col h-[500px]"
                    >
                        {/* Header */}
                        <div className="bg-blue-600 p-4 flex items-center justify-between text-white shadow-md">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                    <Bot className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Job Master AI</h3>
                                    <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                        <p className="text-xs text-blue-100">
                                            {isTyping
                                                ? 'Gemini AI is thinking...'
                                                : aiProvider === 'gemini'
                                                ? 'Powered by Gemini AI (v2 Prompt)'
                                                : 'Online | Local Assistant'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Chat History */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fffff9] dark:bg-gray-900/50">
                            {chatHistory.map((chat, index) => (
                                <div
                                    key={index}
                                    className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeInUp`}
                                >
                                    <div className={`flex items-start space-x-2 max-w-[85%] ${chat.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${chat.role === 'user' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gold-100 dark:bg-gold-900 border border-gold-200'}`} style={{ backgroundColor: chat.role === 'user' ? undefined : 'rgba(255,186,24,0.1)' }}>
                                            {chat.role === 'user' ? <User className="w-4 h-4 text-blue-600" /> : <Bot className="w-4 h-4 text-[rgb(255,186,24)]" />}
                                        </div>
                                        <div
                                            className={`p-3 rounded-2xl text-sm leading-relaxed ${chat.role === 'user'
                                                    ? 'bg-blue-600 text-white rounded-tr-none shadow-sm'
                                                    : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-md border border-gray-100 dark:border-gray-600 rounded-tl-none'
                                                }`}
                                        >
                                            {chat.text}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="text"
                                    placeholder="Ask about jobs, resume, etc..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    className="flex-1 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-white transition-all"
                                />
                                <button
                                    onClick={handleSend}
                                    className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none active:scale-95"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-[10px] text-center text-gray-400 mt-2">Powered by Job Master AI</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Trigger Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-2xl border border-gray-200 dark:border-gray-700 flex items-center justify-center relative group overflow-hidden"
            >
                <div className="absolute inset-0 bg-blue-50 dark:bg-blue-900/30 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                    {isOpen ? (
                        <X className="w-7 h-7 text-blue-600" />
                    ) : (
                        <div className="flex items-center justify-center">
                            <img
                                src="https://api.dicebear.com/7.x/bottts/svg?seed=JobMasterAssist&backgroundType=gradientLinear&backgroundColor=b6e3f4,c0aede"
                                alt="AI Assistant"
                                className="w-12 h-12 rounded-full"
                            />
                        </div>
                    )}
                </div>
                {!isOpen && (
                    <>
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 border-4 border-white dark:border-gray-800 rounded-full animate-pulse z-10" />
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ repeat: Infinity, duration: 2, repeatType: 'reverse' }}
                            className="absolute inset-0 bg-blue-100 rounded-full -z-10"
                        />
                    </>
                )}
            </motion.button>
        </div>
    );
};

export default Chatbot;
