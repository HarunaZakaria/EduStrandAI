import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createCheckoutSession } from '../services/api';
import {
    X, Crown, CheckCircle, Sparkles, Loader2,
    BookOpen, Download, Clock, History, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

const PricingModal = ({ isOpen, onClose }) => {
    const { isPremium } = useAuth();
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleUpgrade = async () => {
        setLoading(true);
        try {
            const data = await createCheckoutSession();
            if (data.success && data.url) {
                window.location.href = data.url;
            }
        } catch (err) {
            const msg = err.response?.data?.message || 'Could not start checkout. Please try again.';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const freePlan = [
        { text: '3 lesson plans per day', icon: BookOpen, included: true },
        { text: 'NaCCA-aligned content', icon: CheckCircle, included: true },
        { text: 'AI-powered generation', icon: Sparkles, included: true },
        { text: 'PDF export', icon: Download, included: false },
        { text: 'Lesson history', icon: History, included: false },
        { text: 'Priority generation', icon: Zap, included: false },
    ];

    const premiumPlan = [
        { text: 'Unlimited lesson plans', icon: BookOpen, included: true },
        { text: 'NaCCA-aligned content', icon: CheckCircle, included: true },
        { text: 'AI-powered generation', icon: Sparkles, included: true },
        { text: 'PDF export & download', icon: Download, included: true },
        { text: 'Save lesson history', icon: History, included: true },
        { text: 'Priority AI generation', icon: Zap, included: true },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div className="relative bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition-colors z-10"
                >
                    <X className="w-5 h-5 text-slate-500" />
                </button>

                {/* Header */}
                <div className="text-center pt-10 pb-6 px-8">
                    <div className="inline-flex items-center gap-2 bg-ghana-gold/10 px-4 py-1.5 rounded-full mb-4">
                        <Crown className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-semibold text-amber-700">Choose Your Plan</span>
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">
                        Unlock the Full Power of <span className="text-[#006B3F]">EduStrand AI</span>
                    </h2>
                    <p className="text-slate-500">
                        Empower your teaching with unlimited AI-generated lesson plans
                    </p>
                </div>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-8 pb-10">
                    {/* Free Plan */}
                    <div className="border-2 border-slate-200 rounded-2xl p-6 relative">
                        <div className="mb-4">
                            <h3 className="text-lg font-bold text-slate-800">Free Plan</h3>
                            <div className="mt-2">
                                <span className="text-4xl font-bold text-slate-900">GHS 0</span>
                                <span className="text-slate-500 text-sm ml-1">/month</span>
                            </div>
                        </div>

                        <ul className="space-y-3 mb-6">
                            {freePlan.map((item, i) => (
                                <li key={i} className={`flex items-center gap-2.5 text-sm ${item.included ? 'text-slate-700' : 'text-slate-400'}`}>
                                    {item.included ? (
                                        <CheckCircle className="w-4 h-4 text-ghana-green flex-shrink-0" />
                                    ) : (
                                        <X className="w-4 h-4 text-slate-300 flex-shrink-0" />
                                    )}
                                    <span className={!item.included ? 'line-through' : ''}>{item.text}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            disabled
                            className="w-full py-3 border-2 border-slate-200 text-slate-400 font-semibold rounded-xl cursor-not-allowed"
                        >
                            Current Plan
                        </button>
                    </div>

                    {/* Premium Plan */}
                    <div className="border-2 border-ghana-green rounded-2xl p-6 relative bg-gradient-to-b from-green-50/50 to-white shadow-lg shadow-ghana-green/10">
                        {/* Popular badge */}
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="bg-ghana-green text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                                RECOMMENDED
                            </span>
                        </div>

                        <div className="mb-4 mt-2">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                Premium <Crown className="w-4 h-4 text-amber-500" />
                            </h3>
                            <div className="mt-2">
                                <span className="text-4xl font-bold text-slate-900">GHS 29</span>
                                <span className="text-slate-500 text-sm ml-1">/month</span>
                            </div>
                        </div>

                        <ul className="space-y-3 mb-6">
                            {premiumPlan.map((item, i) => (
                                <li key={i} className="flex items-center gap-2.5 text-sm text-slate-700">
                                    <CheckCircle className="w-4 h-4 text-ghana-green flex-shrink-0" />
                                    <span className="font-medium">{item.text}</span>
                                </li>
                            ))}
                        </ul>

                        {isPremium ? (
                            <button
                                disabled
                                className="w-full py-3 bg-ghana-green/20 text-ghana-green font-semibold rounded-xl cursor-not-allowed"
                            >
                                ✓ Active
                            </button>
                        ) : (
                            <button
                                onClick={handleUpgrade}
                                disabled={loading}
                                className="w-full py-3 bg-[#006B3F] hover:bg-[#005a35] text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-ghana-green/20 hover:shadow-ghana-green/40"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Zap className="w-5 h-5" />
                                        Upgrade Now
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Footer note */}
                <div className="bg-slate-50 rounded-b-3xl px-8 py-4 text-center">
                    <p className="text-xs text-slate-400">
                        Secure payment powered by Stripe. Cancel anytime. 30-day subscription.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PricingModal;
