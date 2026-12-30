import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Code2, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await axios.post(`${API_BASE}/api/auth/login`, {
                email: email.trim(),
                password,
            });
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify({ name: res.data.name, email: res.data.email }));
            localStorage.setItem("userEmail", res.data.email || email.trim());
            localStorage.setItem("userName", res.data.name || "User");
            navigate("/dashboard");
        } catch (err) {
            setError("Invalid email or password!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white px-4 py-8">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
                {/* Branding Badge */}
                <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm mb-6">
                    <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                        <Code2 className="w-5 h-5" />
                    </div>
                    AI Code Review
                </div>

                <h2 className="text-2xl font-bold mb-1">Welcome back</h2>
                <p className="text-slate-400 text-sm mb-6">Sign in to AI Code Review Assistant</p>

                {error && (
                    <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg mb-4">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm text-slate-300 mb-1.5">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition"
                            placeholder="jigyasa@test.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-1.5">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition font-medium py-2.5 rounded-lg mt-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            "Login"
                        )}
                    </button>
                </form>

                <p className="text-sm text-slate-400 mt-6 text-center">
                    Don&apos;t have an account?{" "}
                    <Link to="/register" className="text-blue-400 hover:underline font-medium">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}