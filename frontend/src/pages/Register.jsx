import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Code2, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const getPasswordStrength = (pwd) => {
        if (!pwd) return { label: "", color: "", width: "0%" };
        let score = 0;
        if (pwd.length >= 6) score++;
        if (pwd.length >= 8) score++;
        if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
        if (/[^A-Za-z0-9]/.test(pwd)) score++;

        if (score <= 1) return { label: "Weak", color: "bg-red-500", text: "text-red-400", width: "33%" };
        if (score === 2) return { label: "Medium", color: "bg-amber-500", text: "text-amber-400", width: "66%" };
        return { label: "Strong", color: "bg-emerald-500", text: "text-emerald-400", width: "100%" };
    };

    const strength = getPasswordStrength(password);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        const usernameRegex = /^[A-Za-z][A-Za-z0-9_ ]{2,29}$/;
        if (!usernameRegex.test(name.trim())) {
            setError(
                "Username must start with a letter and be 3–30 characters long (only letters, numbers, underscore, or spaces allowed)."
            );
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post(`${API_BASE}/api/auth/register`, {
                name: name.trim(),
                email: email.trim(),
                password,
            });
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify({ name: res.data.name, email: res.data.email }));
            localStorage.setItem("userEmail", res.data.email || email.trim());
            localStorage.setItem("userName", res.data.name || name.trim());
            navigate("/dashboard");
        } catch (err) {
            const msg =
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "Registration failed! Email may already be in use.";
            setError(msg);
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

                <h2 className="text-2xl font-bold mb-1">Create account</h2>
                <p className="text-slate-400 text-sm mb-6">Start reviewing your Java code with AI</p>

                {error && (
                    <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg mb-4">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm text-slate-300 mb-1.5">Full Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition"
                            placeholder="Jigyasa"
                        />
                    </div>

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
                                placeholder="Min. 6 characters"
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

                        {/* Password Strength Bar */}
                        {password && (
                            <div className="mt-2 space-y-1">
                                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-300 ${strength.color}`}
                                        style={{ width: strength.width }}
                                    />
                                </div>
                                <p className="text-xs text-slate-400">
                                    Strength: <span className={`font-medium ${strength.text}`}>{strength.label}</span>
                                </p>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition font-medium py-2.5 rounded-lg mt-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Creating account...
                            </>
                        ) : (
                            "Register"
                        )}
                    </button>
                </form>

                <p className="text-sm text-slate-400 mt-6 text-center">
                    Already have an account?{" "}
                    <Link to="/login" className="text-blue-400 hover:underline font-medium">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}