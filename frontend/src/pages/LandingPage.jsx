import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PricingModal from '../components/PricingModal';
import {
    Sparkles, ArrowRight, CheckCircle, BookOpen,
    Download, History, Zap, Crown, Shield, Clock, GraduationCap
} from 'lucide-react';

const LandingPage = () => {
    const { isAuthenticated } = useAuth();
    const [showPricing, setShowPricing] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Nav */}
            <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#006B3F] p-1.5 rounded-lg">
                            <Sparkles className="text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold text-slate-900">EduStrand <span className="text-[#006B3F]">AI</span></span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowPricing(true)}
                            className="hidden sm:inline-flex text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                        >
                            Pricing
                        </button>
                        {isAuthenticated ? (
                            <Link to="/dashboard" className="btn-primary py-2 px-5 text-sm">
                                Dashboard <ArrowRight className="w-4 h-4" />
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                                    Sign In
                                </Link>
                                <Link to="/register" className="btn-primary py-2 px-5 text-sm">
                                    Get Started Free <ArrowRight className="w-4 h-4" />
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-ghana-green/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-ghana-gold/8 rounded-full blur-3xl"></div>
                </div>

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 relative">
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-ghana-gold/10 px-4 py-1.5 rounded-full mb-6 border border-ghana-gold/20">
                            <GraduationCap className="w-4 h-4 text-amber-600" />
                            <span className="text-sm font-medium text-amber-700">Built for Ghanaian Teachers</span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
                            AI-Powered Lesson Plans,{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#006B3F] to-[#00a060]">
                                EduStrand AI
                            </span>
                        </h1>

                        <p className="text-lg text-slate-500 mb-10 max-w-xl mx-auto leading-relaxed">
                            Generate structured, curriculum-aligned lesson plans in seconds.
                            Tailored to Ghana's NaCCA standards with local context and examples.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                to={isAuthenticated ? '/dashboard' : '/register'}
                                className="btn-primary py-4 px-8 text-base shadow-lg shadow-ghana-green/20 hover:shadow-ghana-green/40 transition-all"
                            >
                                Start Planning Free <ArrowRight className="w-5 h-5" />
                            </Link>
                            <button
                                onClick={() => setShowPricing(true)}
                                className="btn-secondary py-4 px-8 text-base"
                            >
                                <Crown className="w-5 h-5 text-amber-500" /> View Pricing
                            </button>
                        </div>

                        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-ghana-green" /> Free to start</span>
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-ghana-green" /> No credit card required</span>
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-ghana-green" /> 2026 Curriculum Ready</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-20 bg-white border-t border-slate-100">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-slate-900 mb-3">Everything Teachers Need</h2>
                        <p className="text-slate-500 max-w-lg mx-auto">From lesson generation to PDF export, we've got your planning covered.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: Sparkles, title: 'AI-Generated Plans', desc: 'Get detailed lesson plans with strands, objectives, activities and assessments in seconds.', color: 'bg-green-50 text-ghana-green' },
                            { icon: Shield, title: 'NaCCA Curriculum', desc: 'Every plan follows Ghana\'s NaCCA Basic School standards and structure.', color: 'bg-amber-50 text-amber-600' },
                            { icon: BookOpen, title: 'Ghanaian Context', desc: 'Examples using local markets, foods, cities, and cultural references students know.', color: 'bg-red-50 text-red-500' },
                            { icon: Download, title: 'PDF Export', desc: 'Download beautiful lesson plans as PDF for printing or sharing.', color: 'bg-blue-50 text-blue-500', premium: true },
                            { icon: History, title: 'Lesson History', desc: 'Save and revisit your generated lesson plans anytime.', color: 'bg-purple-50 text-purple-500', premium: true },
                            { icon: Zap, title: 'Unlimited Plans', desc: 'Generate as many lesson plans as you need with Premium access.', color: 'bg-emerald-50 text-emerald-600', premium: true },
                        ].map((feature, i) => (
                            <div key={i} className="premium-card group relative">
                                {feature.premium && (
                                    <span className="absolute top-4 right-4 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                                        <Crown className="w-3 h-3" /> Premium
                                    </span>
                                )}
                                <div className={`w-10 h-10 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                                    <feature.icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-slate-800 mb-2">{feature.title}</h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-12 text-center text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-60 h-60 bg-ghana-green/10 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-ghana-gold/10 rounded-full blur-3xl"></div>

                        <div className="relative z-10">
                            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Lesson Planning?</h2>
                            <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                                Join hundreds of Ghanaian teachers using AI to create better lesson plans, faster.
                            </p>
                            <Link
                                to={isAuthenticated ? '/dashboard' : '/register'}
                                className="inline-flex items-center gap-2 bg-[#006B3F] hover:bg-[#005a35] text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-ghana-green/30 hover:shadow-ghana-green/50 transition-all text-base"
                            >
                                Get Started Now <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 py-10 bg-white">
                <div className="max-w-6xl mx-auto px-4 text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="bg-[#006B3F] p-1.5 rounded-lg">
                            <Sparkles className="text-white w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-800">EduStrand AI</span>
                    </div>
                    <p className="text-slate-500 text-sm">© 2026 EduStrand AI – Empowering Ghanaian Teachers.</p>
                    <div className="mt-4 flex justify-center gap-4">
                        <div className="w-8 h-1 bg-ghana-red rounded-full"></div>
                        <div className="w-8 h-1 bg-ghana-gold rounded-full"></div>
                        <div className="w-8 h-1 bg-ghana-green rounded-full"></div>
                    </div>
                </div>
            </footer>

            <PricingModal isOpen={showPricing} onClose={() => setShowPricing(false)} />
        </div>
    );
};

export default LandingPage;
