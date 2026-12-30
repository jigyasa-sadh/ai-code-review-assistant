import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import {
    Upload,
    Code2,
    History,
    LogOut,
    FileCode,
    CheckCircle2,
    AlertCircle,
    BarChart3,
    ShieldAlert,
    Loader2,
    X,
    Sparkles,
    Bot,
    Trash2,
    Copy,
    Check,
    Download,
    Search,
    KeyRound,
    Eye,
    EyeOff,
    RefreshCw,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";
const AUTH_API = `${API_BASE}/api/auth`;
const SUBMISSIONS_API = `${API_BASE}/api/submissions`;
const ANALYSIS_API = `${API_BASE}/api/analysis`;

const LANGUAGES = {
    java: {
        label: "Java (.java)",
        ext: ".java",
        defaultFile: "Main.java",
        placeholder: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}`,
    },
    python: {
        label: "Python (.py)",
        ext: ".py",
        defaultFile: "main.py",
        placeholder: `def main():\n    print("Hello World")\n\nif __name__ == "__main__":\n    main()`,
    },
    cpp: {
        label: "C++ (.cpp)",
        ext: ".cpp",
        defaultFile: "main.cpp",
        placeholder: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello World" << endl;\n    return 0;\n}`,
    },
    javascript: {
        label: "JavaScript (.js)",
        ext: ".js",
        defaultFile: "index.js",
        placeholder: `function greet(name) {\n    console.log("Hello " + name);\n}\n\ngreet("World");`,
    },
};

export default function Dashboard() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState("new"); // "new" | "history"
    const [submitTab, setSubmitTab] = useState("file"); // "file" | "snippet"
    const [language, setLanguage] = useState("java");

    const currentLang = LANGUAGES[language];

    // Reset Password state
    const [showResetModal, setShowResetModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetLoading, setResetLoading] = useState(false);
    const [resetMsg, setResetMsg] = useState({ type: "", text: "" });

    // File upload, Drag & Drop, and Preview state
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState("");
    const [showPreview, setShowPreview] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // Snippet state
    const [fileName, setFileName] = useState(LANGUAGES.java.defaultFile);
    const [codeContent, setCodeContent] = useState("");

    // Feedback, Latest Upload & History state
    const [status, setStatus] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [lastSubmission, setLastSubmission] = useState(null);
    const [history, setHistory] = useState([]);

    // Analysis state
    const [analyzingId, setAnalyzingId] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null); // { id, fileName, data }
    const [copied, setCopied] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [langFilter, setLangFilter] = useState("all"); // "all" | ".java" | ".py" | ".cpp" | ".js"

    const userEmail = localStorage.getItem("userEmail") || "";
    const userName = localStorage.getItem("userName") || "User";

    const fetchHistory = async () => {
        if (!userEmail) return;
        try {
            const res = await axios.get(`${SUBMISSIONS_API}/history`, {
                params: { userEmail },
            });
            setHistory(res.data || []);
        } catch (err) {
            console.error("Failed to fetch history", err);
        }
    };

    // Fetch history on load so Quick Stats Cards always show real numbers
    useEffect(() => {
        fetchHistory();
    }, [userEmail]);

    useEffect(() => {
        if (activeNav === "history") {
            fetchHistory();
        }
    }, [activeNav]);

    // Quick Stats calculations
    const getMostUsedLanguage = () => {
        if (history.length === 0) return "—";
        const counts = {};
        history.forEach((item) => {
            const lower = (item.fileName || "").toLowerCase();
            let lang = "Java";
            if (lower.endsWith(".py")) lang = "Python";
            else if (lower.endsWith(".cpp")) lang = "C++";
            else if (lower.endsWith(".js")) lang = "JavaScript";
            counts[lang] = (counts[lang] || 0) + 1;
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    };

    const totalReviews = history.length;
    const mostUsedLanguage = getMostUsedLanguage();
    const avgMaintainability = selectedReport?.data?.maintainabilityIndex
        ? `${selectedReport.data.maintainabilityIndex}%`
        : "—";

    const handleFileSelect = (file) => {
        if (!file) return;
        setSelectedFile(file);
        setLastSubmission(null);
        setSelectedReport(null);
        setStatus({ type: "", message: "" });
        setShowPreview(false);

        const reader = new FileReader();
        reader.onload = (event) => {
            setFilePreview(event.target?.result || "");
        };
        reader.readAsText(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        const lower = file.name.toLowerCase();
        if (!lower.endsWith(".java") && !lower.endsWith(".py") && !lower.endsWith(".cpp") && !lower.endsWith(".js")) {
            setStatus({
                type: "error",
                message: "Only .java, .py, .cpp, and .js files are supported.",
            });
            return;
        }
        handleFileSelect(file);
    };

    const handleLanguageChange = (newLang) => {
        setLanguage(newLang);
        setSelectedFile(null);
        setFilePreview("");
        setShowPreview(false);
        setFileName(LANGUAGES[newLang].defaultFile);
        setLastSubmission(null);
        setSelectedReport(null);
        setStatus({ type: "", message: "" });
    };

    const getLanguageBadge = (name = "") => {
        const lower = name.toLowerCase();
        if (lower.endsWith(".py")) return { text: "PY", cls: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30" };
        if (lower.endsWith(".cpp")) return { text: "CPP", cls: "bg-purple-500/15 text-purple-300 border-purple-500/30" };
        if (lower.endsWith(".js")) return { text: "JS", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" };
        return { text: "JAVA", cls: "bg-blue-500/15 text-blue-300 border-blue-500/30" };
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setResetMsg({ type: "", text: "" });

        if (newPassword.length < 6) {
            setResetMsg({ type: "error", text: "New password must be at least 6 characters." });
            return;
        }
        if (newPassword !== confirmPassword) {
            setResetMsg({ type: "error", text: "New passwords do not match." });
            return;
        }

        setResetLoading(true);
        try {
            const res = await axios.put(`${AUTH_API}/reset-password`, {
                email: userEmail,
                currentPassword,
                newPassword,
            });
            setResetMsg({ type: "success", text: res.data || "Password updated successfully!" });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            const msg =
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "Failed to reset password.";
            setResetMsg({ type: "error", text: msg });
        } finally {
            setResetLoading(false);
        }
    };

    const buildReportText = () => {
        if (!selectedReport) return "";
        const d = selectedReport.data;
        return `# Analysis Report: ${selectedReport.fileName}
Analyzed at: ${new Date(d.analyzedAt).toLocaleString()}

## Complexity Metrics
- Lines of Code: ${d.linesOfCode}
- Classes: ${d.numberOfClasses}
- Methods: ${d.numberOfMethods}
- Cyclomatic Complexity: ${d.cyclomaticComplexity}
- Avg Method Length: ${d.averageMethodLength}
- Maintainability Index: ${d.maintainabilityIndex}%

## Static Code Analysis Issues
${d.issuesSummary || "No issues found."}

## AI Code Review & Suggestions (Gemini)
${d.aiReview || "No AI review available."}
`;
    };

    const handleCopyReport = async () => {
        try {
            await navigator.clipboard.writeText(buildReportText());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Copy failed", err);
        }
    };

    const handleDownloadReport = () => {
        if (!selectedReport) return;
        const d = selectedReport.data;
        const printWindow = window.open("", "_blank");
        if (!printWindow) {
            alert("Please allow pop-ups to download the formatted report.");
            return;
        }

        const issuesHtml = (d.issuesSummary || "No issues found.")
            .split("\n")
            .filter(Boolean)
            .map((issue) => `<li style="margin-bottom:6px;">${issue}</li>`)
            .join("");

        const formattedAiReview = (d.aiReview || "No AI review available.")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/```(\w+)?\n([\s\S]*?)```/g, "<pre><code>$2</code></pre>")
            .replace(/^### (.*)$/gm, "<h3>$1</h3>")
            .replace(/^## (.*)$/gm, "<h2>$1</h2>")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/`([^`]+)`/g, '<code class="inline">$1</code>')
            .replace(/^\* (.*)$/gm, "<li>$1</li>")
            .replace(/\n/g, "<br/>");

        printWindow.document.write(`
            <html>
            <head>
                <title>Code Review Report - ${selectedReport.fileName}</title>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 32px; max-width: 850px; margin: auto; line-height: 1.6; }
                    h1 { color: #0f172a; margin-bottom: 4px; }
                    .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
                    h2 { color: #1e40af; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; margin-top: 28px; }
                    h3 { color: #334155; margin-top: 18px; }
                    .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 12px; }
                    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
                    .card-label { font-size: 12px; color: #64748b; }
                    .card-val { font-size: 22px; font-weight: bold; color: #0f172a; margin-top: 4px; }
                    pre { background: #0f172a; color: #e2e8f0; padding: 14px; border-radius: 8px; overflow-x: auto; font-size: 13px; }
                    code.inline { background: #f1f5f9; padding: 2px 5px; border-radius: 4px; font-size: 13px; color: #b45309; }
                    ul { padding-left: 20px; }
                    @media print { body { padding: 12px; } }
                </style>
            </head>
            <body>
                <h1>Analysis Report: ${selectedReport.fileName}</h1>
                <div class="meta">Analyzed at: ${new Date(d.analyzedAt).toLocaleString()}</div>

                <h2>Complexity Metrics</h2>
                <div class="metrics">
                    <div class="card"><div class="card-label">Lines of Code</div><div class="card-val">${d.linesOfCode}</div></div>
                    <div class="card"><div class="card-label">Classes</div><div class="card-val">${d.numberOfClasses}</div></div>
                    <div class="card"><div class="card-label">Methods</div><div class="card-val">${d.numberOfMethods}</div></div>
                    <div class="card"><div class="card-label">Cyclomatic Complexity</div><div class="card-val">${d.cyclomaticComplexity}</div></div>
                    <div class="card"><div class="card-label">Avg Method Length</div><div class="card-val">${d.averageMethodLength}</div></div>
                    <div class="card"><div class="card-label">Maintainability Index</div><div class="card-val">${d.maintainabilityIndex}%</div></div>
                </div>

                <h2>Static Code Analysis Issues</h2>
                <ul>${issuesHtml}</ul>

                <h2>AI Code Review &amp; Suggestions (Gemini)</h2>
                <div>${formattedAiReview}</div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 300);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userName");
        navigate("/login");
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setStatus({ type: "error", message: `Please select a ${currentLang.ext} file first.` });
            return;
        }
        setLoading(true);
        setStatus({ type: "", message: "" });
        setSelectedReport(null);

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("userEmail", userEmail);

        try {
            const res = await axios.post(`${SUBMISSIONS_API}/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setLastSubmission(res.data);
            setStatus({
                type: "success",
                message: `"${res.data.fileName}" uploaded! Click "Review Code" below to analyze it.`,
            });
            setSelectedFile(null);
            setFilePreview("");
            setShowPreview(false);
            fetchHistory();
        } catch (err) {
            const msg =
                typeof err.response?.data === "string" ? err.response.data : "Upload failed.";
            setStatus({ type: "error", message: msg });
        } finally {
            setLoading(false);
        }
    };

    const handleSnippetSubmit = async (e) => {
        e.preventDefault();
        if (!codeContent.trim()) {
            setStatus({ type: "error", message: "Please paste some code first." });
            return;
        }
        setLoading(true);
        setStatus({ type: "", message: "" });
        setSelectedReport(null);

        let finalFileName = fileName.trim() || currentLang.defaultFile;
        if (!finalFileName.toLowerCase().endsWith(currentLang.ext)) {
            finalFileName = `${finalFileName}${currentLang.ext}`;
        }

        try {
            const res = await axios.post(`${SUBMISSIONS_API}/snippet`, {
                fileName: finalFileName,
                codeContent,
                userEmail,
            });
            setLastSubmission(res.data);
            setStatus({
                type: "success",
                message: `Snippet "${res.data.fileName}" saved! Click "Review Code" below to analyze it.`,
            });
            setCodeContent("");
            fetchHistory();
        } catch (err) {
            const msg =
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "Submission failed.";
            setStatus({ type: "error", message: msg });
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async (item) => {
        setAnalyzingId(item.id);
        setStatus({ type: "", message: "" });
        try {
            const res = await axios.post(`${ANALYSIS_API}/${item.id}`);
            setSelectedReport({ id: item.id, fileName: item.fileName, data: res.data });
            setLastSubmission(null);
        } catch (err) {
            console.error("Analysis failed", err);
            setStatus({
                type: "error",
                message: "Analysis failed. Make sure the backend is running.",
            });
        } finally {
            setAnalyzingId(null);
        }
    };

    const handleViewSavedOrAnalyze = async (item) => {
        setAnalyzingId(item.id);
        setStatus({ type: "", message: "" });
        try {
            const res = await axios.get(`${ANALYSIS_API}/${item.id}`);
            setSelectedReport({ id: item.id, fileName: item.fileName, data: res.data });
        } catch {
            try {
                const res = await axios.post(`${ANALYSIS_API}/${item.id}`);
                setSelectedReport({ id: item.id, fileName: item.fileName, data: res.data });
            } catch (err) {
                console.error("Analysis failed", err);
                setStatus({
                    type: "error",
                    message: "Analysis failed. Make sure the backend is running.",
                });
            }
        } finally {
            setAnalyzingId(null);
        }
    };

    const handleDelete = async (item) => {
        const confirmed = window.confirm(`Are you sure you want to delete "${item.fileName}"?`);
        if (!confirmed) return;

        try {
            await axios.delete(`${SUBMISSIONS_API}/${item.id}`);
            setHistory((prev) => prev.filter((h) => h.id !== item.id));
            if (selectedReport?.id === item.id) {
                setSelectedReport(null);
            }
            setStatus({
                type: "success",
                message: `"${item.fileName}" deleted from history.`,
            });
        } catch (err) {
            console.error("Delete failed", err);
            setStatus({ type: "error", message: "Failed to delete submission." });
        }
    };

    const getIssueBadgeColor = (issue) => {
        if (issue.startsWith("[Security]")) return "bg-red-500/10 border-red-500/30 text-red-400";
        if (issue.startsWith("[Bug Risk]")) return "bg-orange-500/10 border-orange-500/30 text-orange-400";
        if (issue.startsWith("[Code Smell]")) return "bg-amber-500/10 border-amber-500/30 text-amber-300";
        if (issue.startsWith("[Clean]")) return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
        return "bg-blue-500/10 border-blue-500/30 text-blue-300";
    };

    const renderReportCard = () => {
        if (!selectedReport) return null;
        return (
            <div className="bg-slate-900 border border-blue-500/30 rounded-xl p-6 space-y-6 mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-blue-400" />
                            Analysis Report: {selectedReport.fileName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Analyzed at {new Date(selectedReport.data.analyzedAt).toLocaleString()}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => handleAnalyze({ id: selectedReport.id, fileName: selectedReport.fileName })}
                            disabled={analyzingId === selectedReport.id}
                            className="flex items-center gap-1.5 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-medium px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                            title="Re-run AI Analysis"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${analyzingId === selectedReport.id ? "animate-spin" : ""}`} />
                            {analyzingId === selectedReport.id ? "Re-running..." : "Re-run Review"}
                        </button>
                        <button
                            onClick={handleCopyReport}
                            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition"
                            title="Copy Report"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    Copy
                                </>
                            )}
                        </button>
                        <button
                            onClick={handleDownloadReport}
                            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition"
                            title="Download PDF Report"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Download PDF
                        </button>
                        <button
                            onClick={() => setSelectedReport(null)}
                            className="text-slate-400 hover:text-white p-1"
                            title="Close Report"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Complexity Metrics Grid */}
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                        Complexity Metrics
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Lines of Code</p>
                            <p className="text-2xl font-bold text-white mt-1">
                                {selectedReport.data.linesOfCode}
                            </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Classes</p>
                            <p className="text-2xl font-bold text-white mt-1">
                                {selectedReport.data.numberOfClasses}
                            </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Methods</p>
                            <p className="text-2xl font-bold text-white mt-1">
                                {selectedReport.data.numberOfMethods}
                            </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Cyclomatic Complexity</p>
                            <p className="text-2xl font-bold text-blue-400 mt-1">
                                {selectedReport.data.cyclomaticComplexity}
                            </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Avg Method Length</p>
                            <p className="text-2xl font-bold text-white mt-1">
                                {selectedReport.data.averageMethodLength}
                            </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                            <p className="text-xs text-slate-400">Maintainability Index</p>
                            <p className="text-2xl font-bold text-emerald-400 mt-1">
                                {selectedReport.data.maintainabilityIndex}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Static Analysis Findings */}
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-amber-400" />
                        Static Code Analysis Issues
                    </h4>
                    <div className="space-y-2">
                        {(selectedReport.data.issuesSummary || "")
                            .split("\n")
                            .filter(Boolean)
                            .map((issue, idx) => (
                                <div
                                    key={idx}
                                    className={`text-sm px-4 py-2.5 rounded-lg border ${getIssueBadgeColor(issue)}`}
                                >
                                    {issue}
                                </div>
                            ))}
                    </div>
                </div>

                {/* AI Code Review Section */}
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                        <Bot className="w-4 h-4 text-purple-400" />
                        AI Code Review & Suggestions (Gemini)
                    </h4>
                    <div className="bg-slate-950 border border-purple-500/30 rounded-lg p-5 text-sm text-slate-200 leading-relaxed space-y-3 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-semibold [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-purple-300 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-amber-300 [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_strong]:text-white">
                        <ReactMarkdown>
                            {selectedReport.data.aiReview || "No AI review available for this submission yet."}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-white">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-row md:flex-col items-center md:items-stretch justify-between p-4 md:p-5">
                <div>
                    <h1 className="text-xl font-bold text-blue-400 flex items-center gap-2 md:mb-8">
                        <Code2 className="w-6 h-6" /> AI Code Review
                    </h1>
                    <nav className="hidden md:block space-y-2">
                        <button
                            onClick={() => {
                                setActiveNav("new");
                                setStatus({ type: "", message: "" });
                                setSelectedReport(null);
                                setLastSubmission(null);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                                activeNav === "new"
                                    ? "bg-blue-600/20 text-blue-400"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            }`}
                        >
                            <Upload className="w-4 h-4" /> New Review
                        </button>
                        <button
                            onClick={() => {
                                setActiveNav("history");
                                setStatus({ type: "", message: "" });
                                setSelectedReport(null);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                                activeNav === "history"
                                    ? "bg-blue-600/20 text-blue-400"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            }`}
                        >
                            <History className="w-4 h-4" /> Review History
                        </button>
                    </nav>
                </div>

                <div className="flex flex-row md:flex-col gap-1">
                    <button
                        onClick={() => {
                            setResetMsg({ type: "", text: "" });
                            setShowResetModal(true);
                        }}
                        className="flex items-center gap-2 text-slate-400 hover:text-blue-400 text-sm px-4 py-2 transition"
                    >
                        <KeyRound className="w-4 h-4" /> Reset Password
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm px-4 py-2 transition"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-5 md:p-10 max-w-5xl w-full">
                <h2 className="text-3xl font-bold mb-2">Welcome, {userName}</h2>
                <p className="text-slate-400 mb-6">
                    Choose a language, then upload a source file or paste a code snippet for static analysis and AI-powered review.
                </p>

                {/* Quick Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <p className="text-xs text-slate-400">Total Reviews</p>
                        <p className="text-2xl font-bold text-white mt-1">{totalReviews}</p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <p className="text-xs text-slate-400">Most Used Language</p>
                        <p className="text-2xl font-bold text-blue-400 mt-1">{mostUsedLanguage}</p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <p className="text-xs text-slate-400">Latest Maintainability</p>
                        <p className="text-2xl font-bold text-emerald-400 mt-1">{avgMaintainability}</p>
                    </div>
                </div>

                {/* Status Message */}
                {status.message && (
                    <div
                        className={`mb-6 flex items-center gap-2 px-4 py-3 rounded-lg text-sm border ${
                            status.type === "success"
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                : "bg-red-500/10 border-red-500/30 text-red-400"
                        }`}
                    >
                        {status.type === "success" ? (
                            <CheckCircle2 className="w-4 h-4" />
                        ) : (
                            <AlertCircle className="w-4 h-4" />
                        )}
                        {status.message}
                    </div>
                )}

                {activeNav === "new" ? (
                    <div>
                        {/* Language Dropdown + Tabs */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800 pb-3 sm:pb-0">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        setSubmitTab("file");
                                        setStatus({ type: "", message: "" });
                                        setLastSubmission(null);
                                        setSelectedReport(null);
                                    }}
                                    className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                        submitTab === "file"
                                            ? "border-blue-500 text-blue-400"
                                            : "border-transparent text-slate-400 hover:text-white"
                                    }`}
                                >
                                    Upload Source File
                                </button>
                                <button
                                    onClick={() => {
                                        setSubmitTab("snippet");
                                        setStatus({ type: "", message: "" });
                                        setLastSubmission(null);
                                        setSelectedReport(null);
                                    }}
                                    className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                        submitTab === "snippet"
                                            ? "border-blue-500 text-blue-400"
                                            : "border-transparent text-slate-400 hover:text-white"
                                    }`}
                                >
                                    Paste Code Snippet
                                </button>
                            </div>

                            <div className="flex items-center gap-2 sm:mb-2">
                                <label className="text-xs text-slate-400 font-medium">Language:</label>
                                <select
                                    value={language}
                                    onChange={(e) => handleLanguageChange(e.target.value)}
                                    className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                >
                                    {Object.entries(LANGUAGES).map(([key, info]) => (
                                        <option key={key} value={key}>
                                            {info.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {submitTab === "file" ? (
                            <form onSubmit={handleFileUpload} className="space-y-4">
                                <label
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    className={`block border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition ${
                                        isDragging
                                            ? "border-blue-400 bg-blue-500/10"
                                            : "border-slate-700 hover:border-blue-500 bg-slate-900/50"
                                    }`}
                                >
                                    <input
                                        type="file"
                                        accept={currentLang.ext}
                                        className="hidden"
                                        onChange={(e) => handleFileSelect(e.target.files[0])}
                                    />
                                    <Upload className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                                    <p className="text-lg font-medium mb-1">
                                        {selectedFile
                                            ? selectedFile.name
                                            : `Drag & drop or click to browse your ${currentLang.ext} file`}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        Supported: .java, .py, .cpp, .js
                                    </p>
                                </label>

                                {/* Code Preview Toggle */}
                                {selectedFile && filePreview && (
                                    <div className="space-y-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowPreview((prev) => !prev)}
                                            className="flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition"
                                        >
                                            {showPreview ? (
                                                <>
                                                    <EyeOff className="w-3.5 h-3.5" />
                                                    Hide Code Preview
                                                </>
                                            ) : (
                                                <>
                                                    <Eye className="w-3.5 h-3.5" />
                                                    Preview Code
                                                </>
                                            )}
                                        </button>
                                        {showPreview && (
                                            <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 max-h-64 overflow-auto">
                                                {filePreview}
                                            </pre>
                                        )}
                                    </div>
                                )}

                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                    >
                                        {loading ? "Uploading..." : "Upload & Save Code"}
                                    </button>

                                    {lastSubmission && (
                                        <button
                                            type="button"
                                            onClick={() => handleAnalyze(lastSubmission)}
                                            disabled={analyzingId === lastSubmission.id}
                                            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                        >
                                            {analyzingId === lastSubmission.id ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Reviewing...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Review Code ({lastSubmission.fileName})
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleSnippetSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">File Name</label>
                                    <input
                                        type="text"
                                        value={fileName}
                                        onChange={(e) => {
                                            setFileName(e.target.value);
                                            setLastSubmission(null);
                                        }}
                                        placeholder={`e.g., ${currentLang.defaultFile}`}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">
                                        {currentLang.label} Code
                                    </label>
                                    <textarea
                                        rows={12}
                                        value={codeContent}
                                        onChange={(e) => {
                                            setCodeContent(e.target.value);
                                            setLastSubmission(null);
                                        }}
                                        placeholder={currentLang.placeholder}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                    >
                                        {loading ? "Submitting..." : "Submit Snippet"}
                                    </button>

                                    {lastSubmission && (
                                        <button
                                            type="button"
                                            onClick={() => handleAnalyze(lastSubmission)}
                                            disabled={analyzingId === lastSubmission.id}
                                            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                        >
                                            {analyzingId === lastSubmission.id ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Reviewing...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Review Code ({lastSubmission.fileName})
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}

                        {renderReportCard()}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {renderReportCard()}

                        {/* Search Bar + Language Filter */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search submissions by file name..."
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                        title="Clear search"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <select
                                value={langFilter}
                                onChange={(e) => setLangFilter(e.target.value)}
                                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="all">All Languages</option>
                                <option value=".java">Java (.java)</option>
                                <option value=".py">Python (.py)</option>
                                <option value=".cpp">C++ (.cpp)</option>
                                <option value=".js">JavaScript (.js)</option>
                            </select>
                        </div>

                        {/* Submission List */}
                        <div className="space-y-3">
                            {(() => {
                                const filteredHistory = history.filter((item) => {
                                    const matchesSearch = item.fileName
                                        .toLowerCase()
                                        .includes(searchQuery.toLowerCase());
                                    const matchesLang =
                                        langFilter === "all" ||
                                        item.fileName.toLowerCase().endsWith(langFilter);
                                    return matchesSearch && matchesLang;
                                });

                                if (history.length === 0) {
                                    return (
                                        <p className="text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                                            No submissions yet. Upload a file or paste a snippet in "New Review".
                                        </p>
                                    );
                                }

                                if (filteredHistory.length === 0) {
                                    return (
                                        <p className="text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                                            No submissions found matching your filter.
                                        </p>
                                    );
                                }

                                return filteredHistory.map((item) => {
                                    const badge = getLanguageBadge(item.fileName);
                                    return (
                                        <div
                                            key={item.id}
                                            className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                <FileCode className="w-5 h-5 text-blue-400" />
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium text-sm">{item.fileName}</p>
                                                        <span
                                                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${badge.cls}`}
                                                        >
                                                            {badge.text}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-400">
                                                        {item.submissionType} •{" "}
                                                        {new Date(item.submittedAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleViewSavedOrAnalyze(item)}
                                                    disabled={analyzingId === item.id}
                                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-lg transition"
                                                >
                                                    {analyzingId === item.id ? (
                                                        <>
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                            Loading...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <BarChart3 className="w-3.5 h-3.5" />
                                                            View Review
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item)}
                                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                                                    title="Delete Submission"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>
                )}
            </main>

            {/* Reset Password Modal */}
            {showResetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
                    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <KeyRound className="w-5 h-5 text-blue-400" />
                                Reset Password
                            </h3>
                            <button
                                onClick={() => setShowResetModal(false)}
                                className="text-slate-400 hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {resetMsg.text && (
                            <div
                                className={`mb-4 text-sm px-3 py-2.5 rounded-lg border ${
                                    resetMsg.type === "success"
                                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                        : "bg-red-500/10 border-red-500/30 text-red-400"
                                }`}
                            >
                                {resetMsg.text}
                            </div>
                        )}

                        <form onSubmit={handleResetPassword} className="space-y-3">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Current Password</label>
                                <input
                                    type="password"
                                    required
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                                    placeholder="Enter current password"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">New Password</label>
                                <input
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                                    placeholder="Min. 6 characters"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                                    placeholder="Re-enter new password"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowResetModal(false)}
                                    className="px-4 py-2 text-sm text-slate-300 hover:text-white bg-slate-800 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetLoading}
                                    className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg"
                                >
                                    {resetLoading ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}