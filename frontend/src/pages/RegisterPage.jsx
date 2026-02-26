import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import { Sparkles, Loader2, Mail, Lock, User, AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const RegisterPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters.');
            setLoading(false);
            return;
        }

        try {
            const data = await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
            if (data.success) {
                login(data.token, data.user);
                toast.success('Account created! Welcome! 🎉');
                navigate('/dashboard');
            }
        } catch (err) {
            const msg = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    // Password strength indicator
    const getPasswordStrength = () => {
        const pwd = formData.password;
        if (!pwd) return { label: '', color: '', width: '0%' };
        if (pwd.length < 6) return { label: 'Weak', color: 'bg-red-400', width: '33%' };
        if (pwd.length < 10) return { label: 'Fair', color: 'bg-yellow-400', width: '66%' };
        return { label: 'Strong', color: 'bg-green-500', width: '100%' };
    };

    const strength = getPasswordStrength();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-green-50/30 to-amber-50/20 px-4 py-8">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-ghana-green/5 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-ghana-gold/10 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 group">
                        <div className="bg-[#006B3F] p-2.5 rounded-xl shadow-lg shadow-ghana-green/20 group-hover:shadow-ghana-green/40 transition-shadow">
                            <Sparkles className="text-white w-6 h-6" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">EduStrand <span className="text-[#006B3F]">AI</span></h1>
                        </div>
                    </Link>
                    <p className="text-slate-500 mt-3 text-sm">Create your free teacher account</p>
                </div>

                {/* Card */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/60 p-8">
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm flex items-start gap-2 mb-6">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="label-text">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Kwame Mensah"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input-field pl-10"
                                    required
                                    autoComplete="name"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="label-text">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="teacher@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field pl-10"
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="label-text">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Min. 6 characters"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input-field pl-10 pr-10"
                                    required
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {/* Password strength */}
                            {formData.password && (
                                <div className="mt-2">
                                    <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                                            style={{ width: strength.width }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">{strength.label}</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="label-text">Confirm Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    placeholder="Retype your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="input-field pl-10"
                                    required
                                    autoComplete="new-password"
                                />
                                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3.5 text-base mt-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create Free Account'
                            )}
                        </button>
                    </form>

                    {/* Feature bullets */}
                    <div className="mt-5 pt-5 border-t border-slate-100">
                        <div className="flex flex-col gap-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-ghana-green" /> 3 free lesson plans per day</span>
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-ghana-green" /> NaCCA-aligned curriculum</span>
                            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-ghana-green" /> Upgrade anytime for premium features</span>
                        </div>
                    </div>

                    <div className="mt-5 text-center">
                        <p className="text-sm text-slate-500">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-[#006B3F] hover:text-[#005a35] transition-colors">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Ghana flag decoration */}
                <div className="mt-6 flex justify-center gap-3">
                    <div className="w-8 h-1 bg-ghana-red rounded-full"></div>
                    <div className="w-8 h-1 bg-ghana-gold rounded-full"></div>
                    <div className="w-8 h-1 bg-ghana-green rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
