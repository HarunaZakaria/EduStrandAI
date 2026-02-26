import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateLesson, getLessonHistory, deleteLesson } from '../services/api';
import PricingModal from '../components/PricingModal';
import {
    BookOpen, Download, Loader2, Sparkles, Calendar, Clock,
    GraduationCap, CheckCircle, AlertCircle, ArrowRight,
    Crown, LogOut, History, Trash2, ChevronRight, Zap, X
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';

const DashboardPage = () => {
    const { user, isPremium, isFree, logout, loadUser } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [formData, setFormData] = useState({
        subject: '', grade: 'Basic 1', term: '1',
        week: '1', topic: '', duration: '60 mins'
    });
    const [lesson, setLesson] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [usage, setUsage] = useState(null);
    const [showPricing, setShowPricing] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [historyData, setHistoryData] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const lessonRef = useRef(null);

    // Check for payment success
    useEffect(() => {
        const payment = searchParams.get('payment');
        if (payment === 'success') {
            toast.success('🎉 Premium activated! Enjoy unlimited lesson plans!');
            loadUser(); // Refresh user data
            window.history.replaceState({}, '', '/dashboard');
        } else if (payment === 'cancelled') {
            toast('Payment cancelled.', { icon: '❌' });
            window.history.replaceState({}, '', '/dashboard');
        }
    }, [searchParams, loadUser]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const result = await generateLesson(formData);
            if (result.success) {
                setLesson(result.data);
                if (result.usage) setUsage(result.usage);
                toast.success('Lesson plan generated!');
            } else {
                setError(result.message || 'Failed to generate lesson plan.');
            }
        } catch (err) {
            const errData = err.response?.data;
            if (errData?.upgradeRequired) {
                setError(errData.message);
                setShowPricing(true);
            } else {
                setError(errData?.message || err.message || 'An error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    const exportPDF = async () => {
        if (!isPremium) {
            setShowPricing(true);
            toast('PDF export is a Premium feature.', { icon: '👑' });
            return;
        }
        if (!lessonRef.current) return;

        const toastId = toast.loading('Generating PDF...');
        try {
            const canvas = await html2canvas(lessonRef.current, {
                scale: 2, useCORS: true, logging: false,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Lesson_Plan_${formData.topic.replace(/\s+/g, '_')}.pdf`);
            toast.success('PDF downloaded!', { id: toastId });
        } catch {
            toast.error('PDF generation failed.', { id: toastId });
        }
    };

    const handleViewHistory = async () => {
        if (!isPremium) {
            setShowPricing(true);
            return;
        }
        setShowHistory(true);
        setHistoryLoading(true);
        try {
            const data = await getLessonHistory();
            if (data.success) setHistoryData(data.data);
        } catch {
            toast.error('Could not load history.');
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleDeleteHistory = async (id) => {
        try {
            await deleteLesson(id);
            setHistoryData(historyData.filter(l => l._id !== id));
            toast.success('Lesson deleted.');
        } catch {
            toast.error('Could not delete lesson.');
        }
    };

    const handleLoadFromHistory = (historyItem) => {
        setLesson(historyItem.lessonPlan);
        setFormData({
            subject: historyItem.subject,
            grade: historyItem.grade,
            term: historyItem.term || '1',
            week: historyItem.week || '1',
            topic: historyItem.topic,
            duration: historyItem.duration || '60 mins'
        });
        setShowHistory(false);
        toast.success('Lesson loaded from history.');
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        toast.success('Logged out.');
    };

    const dailyUsed = usage?.used || user?.lessonCountToday || 0;
    const dailyLimit = isPremium ? '∞' : 3;

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#006B3F] p-2 rounded-lg">
                            <Sparkles className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">EduStrand <span className="text-[#006B3F]">AI</span></h1>
                            <p className="text-xs text-slate-500 font-medium">Ghana Lesson Planner • NaCCA Aligned</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Usage badge */}
                        <span className="hidden sm:flex text-xs font-medium px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" />
                            {dailyUsed}/{dailyLimit} today
                        </span>

                        {/* Subscription badge */}
                        {isPremium ? (
                            <span className="hidden sm:flex text-xs font-bold px-3 py-1.5 bg-gradient-to-r from-amber-100 to-yellow-50 text-amber-700 rounded-full border border-amber-200 items-center gap-1.5">
                                <Crown className="w-3.5 h-3.5" /> Premium
                            </span>
                        ) : (
                            <button
                                onClick={() => setShowPricing(true)}
                                className="hidden sm:flex text-xs font-bold px-3 py-1.5 bg-gradient-to-r from-[#006B3F] to-[#008f55] text-white rounded-full items-center gap-1.5 hover:shadow-lg hover:shadow-ghana-green/20 transition-all"
                            >
                                <Zap className="w-3.5 h-3.5" /> Upgrade
                            </button>
                        )}

                        {/* User menu */}
                        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
                            <div className="w-8 h-8 rounded-full bg-[#006B3F] flex items-center justify-center text-white font-bold text-sm">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="hidden md:block text-sm font-medium text-slate-700">{user?.name}</span>
                            <button onClick={handleLogout} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors" title="Logout">
                                <LogOut className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* Form Section */}
                    <div className="lg:col-span-5">
                        <div className="premium-card">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <BookOpen className="text-ghana-green w-5 h-5" />
                                    <h2 className="text-xl font-bold">Lesson Details</h2>
                                </div>
                                {isPremium && (
                                    <button
                                        onClick={handleViewHistory}
                                        className="flex items-center gap-1.5 text-xs font-medium text-[#006B3F] hover:text-[#005a35] transition-colors"
                                    >
                                        <History className="w-3.5 h-3.5" /> History
                                    </button>
                                )}
                            </div>

                            <form onSubmit={handleGenerate} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label-text">Subject</label>
                                        <input type="text" name="subject" placeholder="e.g. Science" value={formData.subject} onChange={handleChange} className="input-field" required />
                                    </div>
                                    <div>
                                        <label className="label-text">Grade</label>
                                        <select name="grade" value={formData.grade} onChange={handleChange} className="input-field">
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
                                                <option key={i} value={`Basic ${i}`}>Basic {i}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label-text">Term</label>
                                        <select name="term" value={formData.term} onChange={handleChange} className="input-field">
                                            <option value="1">Term 1</option>
                                            <option value="2">Term 2</option>
                                            <option value="3">Term 3</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label-text">Week</label>
                                        <input type="number" name="week" min="1" max="12" value={formData.week} onChange={handleChange} className="input-field" />
                                    </div>
                                </div>

                                <div>
                                    <label className="label-text">Topic</label>
                                    <input type="text" name="topic" placeholder="e.g. Photosynthesis" value={formData.topic} onChange={handleChange} className="input-field" required />
                                </div>

                                <div>
                                    <label className="label-text">Duration</label>
                                    <input type="text" name="duration" placeholder="e.g. 60 mins" value={formData.duration} onChange={handleChange} className="input-field" />
                                </div>

                                <button type="submit" disabled={loading} className="btn-primary w-full mt-4 py-4">
                                    {loading ? (
                                        <><Loader2 className="w-5 h-5 animate-spin" /> Generating with AI...</>
                                    ) : (
                                        <>Generate Lesson Plan <ArrowRight className="w-5 h-5" /></>
                                    )}
                                </button>

                                {/* Usage indicator for free users */}
                                {isFree && (
                                    <div className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-xl p-3 mt-2">
                                        <span className="text-xs text-amber-700 font-medium">
                                            Daily usage: {dailyUsed}/3
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setShowPricing(true)}
                                            className="text-xs font-bold text-[#006B3F] hover:underline flex items-center gap-1"
                                        >
                                            Go Unlimited <ChevronRight className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Why use section */}
                        <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-white">
                            <h3 className="flex items-center gap-2 font-bold mb-3">
                                <Sparkles className="text-ghana-gold w-5 h-5" />
                                Why use EduStrand AI?
                            </h3>
                            <ul className="space-y-2 text-slate-300 text-sm">
                                <li className="flex gap-2"><CheckCircle className="text-ghana-green w-4 h-4 mt-0.5 flex-shrink-0" /><span>Aligned with latest NaCCA Basic School Standards.</span></li>
                                <li className="flex gap-2"><CheckCircle className="text-ghana-green w-4 h-4 mt-0.5 flex-shrink-0" /><span>Tailored to Ghanaian cultural context and examples.</span></li>
                                <li className="flex gap-2"><CheckCircle className="text-ghana-green w-4 h-4 mt-0.5 flex-shrink-0" /><span>Saves hours of manual planning for busy teachers.</span></li>
                            </ul>
                        </div>
                    </div>

                    {/* Result Section */}
                    <div className="lg:col-span-7">
                        {error && (
                            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 text-red-700 mb-6">
                                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                                <div>
                                    <p className="font-bold">Error</p>
                                    <p className="text-sm">{error}</p>
                                    {error.includes('limit') && (
                                        <button onClick={() => setShowPricing(true)} className="mt-2 text-sm font-bold text-[#006B3F] hover:underline flex items-center gap-1">
                                            <Crown className="w-4 h-4" /> Upgrade to Premium
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {!lesson && !loading && !error && (
                            <div className="border-4 border-dashed border-slate-200 rounded-2xl p-20 flex flex-col items-center justify-center text-center opacity-60 h-full">
                                <BookOpen className="w-16 h-16 text-slate-300 mb-4" />
                                <h3 className="text-xl font-bold text-slate-400">Ready to Plan?</h3>
                                <p className="text-slate-400 mt-2 max-w-xs">Fill in the details on the left to generate your AI-powered lesson plan.</p>
                            </div>
                        )}

                        {loading && !lesson && (
                            <div className="bg-white rounded-2xl p-20 flex flex-col items-center justify-center text-center shadow-xl h-full border border-slate-100">
                                <Loader2 className="w-16 h-16 text-ghana-green animate-spin mb-4" />
                                <h3 className="text-xl font-bold text-slate-800">Working Our Magic...</h3>
                                <p className="text-slate-500 mt-2">Our AI is crafting your NaCCA-aligned lesson plan with Ghanaian context.</p>
                            </div>
                        )}

                        {lesson && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                                    <span className="text-sm font-medium text-slate-500">Plan Generated Successfully</span>
                                    <button
                                        onClick={exportPDF}
                                        className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg transition-colors ${isPremium
                                            ? 'bg-[#006B3F] text-white hover:bg-[#005a35]'
                                            : 'bg-slate-100 text-slate-400 cursor-pointer'
                                            }`}
                                    >
                                        <Download className="w-4 h-4" />
                                        {isPremium ? 'Download PDF' : (
                                            <span className="flex items-center gap-1">PDF <Crown className="w-3 h-3 text-amber-500" /></span>
                                        )}
                                    </button>
                                </div>

                                <div ref={lessonRef} className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                                    <div className="bg-[#006B3F] p-8 text-white">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h2 className="text-3xl font-bold mb-2">Lesson Plan</h2>
                                                <div className="flex flex-wrap gap-4 text-ghana-gold font-medium">
                                                    <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> {formData.grade}</span>
                                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Week {formData.week}, Term {formData.term}</span>
                                                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formData.duration}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <Sparkles className="w-10 h-10 text-ghana-gold opacity-50 ml-auto mb-2" />
                                                <p className="text-xs opacity-75">EduStrand AI</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Strand</h4>
                                                <p className="text-lg font-bold text-slate-800">{lesson.strand}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Sub-Strand</h4>
                                                <p className="text-lg font-bold text-slate-800">{lesson.subStrand}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Topic</h4>
                                            <p className="text-xl font-bold text-[#006B3F]">{formData.topic}</p>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
                                                <CheckCircle className="w-4 h-4 text-ghana-green" /> Learning Objectives
                                            </h4>
                                            <ul className="grid grid-cols-1 gap-3">
                                                {lesson.objectives?.map((obj, i) => (
                                                    <li key={i} className="flex gap-3 text-slate-700 bg-slate-50 p-3 rounded-lg border-l-2 border-ghana-green">
                                                        <span className="font-bold text-ghana-green">{i + 1}.</span> {obj}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
                                                <BookOpen className="w-4 h-4 text-ghana-gold" /> Materials & Resources
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {lesson.teachingLearningResources?.map((res, i) => (
                                                    <span key={i} className="bg-ghana-gold/10 text-slate-800 px-3 py-1.5 rounded-full text-sm font-medium border border-ghana-gold/20">
                                                        {res}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h4 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Teaching & Learning Activities</h4>
                                            <div className="space-y-4">
                                                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                                                    <h5 className="font-bold text-[#CE1126] mb-2 flex items-center gap-2">
                                                        <span className="w-2 h-2 bg-[#CE1126] rounded-full"></span> Starter (Introduction)
                                                    </h5>
                                                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{lesson.activities?.starter}</p>
                                                </div>
                                                <div className="bg-green-50/30 p-5 rounded-xl border border-ghana-green/20">
                                                    <h5 className="font-bold text-[#006B3F] mb-2 flex items-center gap-2">
                                                        <span className="w-2 h-2 bg-[#006B3F] rounded-full"></span> Main Activity
                                                    </h5>
                                                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{lesson.activities?.main}</p>
                                                </div>
                                                <div className="bg-amber-50/30 p-5 rounded-xl border border-ghana-gold/20">
                                                    <h5 className="font-bold text-[#A68900] mb-2 flex items-center gap-2">
                                                        <span className="w-2 h-2 bg-[#FCD116] rounded-full"></span> Plenary (Closure)
                                                    </h5>
                                                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{lesson.activities?.plenary}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-bold text-slate-800">Assessment</h4>
                                                <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600 italic">
                                                    "{lesson.assessment}"
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-bold text-slate-800">Teacher's Reflection</h4>
                                                <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600">
                                                    {lesson.reflection}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="mt-20 border-t border-slate-200 py-10 bg-white">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-slate-500 text-sm">© 2026 EduStrand AI – Ghana Lesson Planner. Empowering Ghanaian Teachers.</p>
                    <div className="mt-4 flex justify-center gap-4">
                        <div className="w-8 h-1 bg-ghana-red"></div>
                        <div className="w-8 h-1 bg-ghana-gold"></div>
                        <div className="w-8 h-1 bg-ghana-green"></div>
                    </div>
                </div>
            </footer>

            {/* Pricing Modal */}
            <PricingModal isOpen={showPricing} onClose={() => setShowPricing(false)} />

            {/* History Sidebar */}
            {showHistory && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
                    <div className="relative bg-white w-full max-w-md shadow-2xl overflow-y-auto animate-slide-left">
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex items-center justify-between z-10">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <History className="w-5 h-5 text-ghana-green" /> Lesson History
                            </h3>
                            <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <div className="p-6">
                            {historyLoading ? (
                                <div className="text-center py-10">
                                    <Loader2 className="w-8 h-8 text-ghana-green animate-spin mx-auto mb-2" />
                                    <p className="text-slate-500 text-sm">Loading history...</p>
                                </div>
                            ) : historyData.length === 0 ? (
                                <div className="text-center py-10">
                                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                                    <p className="text-slate-400 text-sm">No saved lessons yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {historyData.map((item) => (
                                        <div key={item._id} className="bg-slate-50 rounded-xl p-4 border border-slate-100 hover:border-ghana-green/30 transition-colors group">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1 cursor-pointer" onClick={() => handleLoadFromHistory(item)}>
                                                    <h4 className="font-bold text-slate-800 text-sm group-hover:text-[#006B3F] transition-colors">{item.topic}</h4>
                                                    <p className="text-xs text-slate-500 mt-1">{item.subject} • {item.grade}</p>
                                                    <p className="text-xs text-slate-400 mt-1">{new Date(item.createdAt).toLocaleDateString()}</p>
                                                </div>
                                                <button onClick={() => handleDeleteHistory(item._id)} className="p-1.5 hover:bg-red-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                                                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
