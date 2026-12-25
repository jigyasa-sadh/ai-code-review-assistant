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
} from "lucide-react";

const SUBMISSIONS_API = "http://localhost:8080/api/submissions";
const ANALYSIS_API = "http://localhost:8080/api/analysis";

export default function Dashboard() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState("new"); // "new" | "history"
    const [submitTab, setSubmitTab] = useState("file"); // "file" | "snippet"

    // File upload state
    const [selectedFile, setSelectedFile] = useState(null);

    // Snippet state
    const [fileName, setFileName] = useState("Main.java");
    const [codeContent, setCodeContent] = useState("");

    // Feedback, Latest Upload & History state
    const [status, setStatus] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [lastSubmission, setLastSubmission] = useState(null); // { id, fileName, ... }
    const [history, setHistory] = useState([]);

    // Analysis state
    const [analyzingId, setAnalyzingId] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null); // { fileName, data }
    const [copied, setCopied] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const userEmail = localStorage.getItem("userEmail") || "";
    const userName = localStorage.getItem("userName") || "User";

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
        const blob = new Blob([buildReportText()], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${selectedReport.fileName.replace(/\.java$/i, "")}-review.md`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`${SUBMISSIONS_API}/history`, {
                params: { userEmail },
            });
            setHistory(res.data);
        } catch (err) {
            console.error("Failed to fetch history", err);
        }
    };

    useEffect(() => {
        if (activeNav === "history") {
            fetchHistory();
        }
    }, [activeNav]);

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
            setStatus({ type: "error", message: "Please select a .java file first." });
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
            setStatus({ type: "error", message: "Please paste some Java code first." });
            return;
        }
        setLoading(true);
        setStatus({ type: "", message: "" });
        setSelectedReport(null);

        try {
            const res = await axios.post(`${SUBMISSIONS_API}/snippet`, {
                fileName: fileName.trim() || "Snippet.java",
                codeContent,
                userEmail,
            });
            setLastSubmission(res.data);
            setStatus({
                type: "success",
                message: `Snippet "${res.data.fileName}" saved! Click "Review Code" below to analyze it.`,
            });
            setCodeContent("");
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
            setSelectedReport({ fileName: item.fileName, data: res.data });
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
            setSelectedReport({ fileName: item.fileName, data: res.data });
        } catch {
            try {
                const res = await axios.post(`${ANALYSIS_API}/${item.id}`);
                setSelectedReport({ fileName: item.fileName, data: res.data });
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
            if (selectedReport?.fileName === item.fileName) {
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
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-blue-400" />
                            Analysis Report: {selectedReport.fileName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Analyzed at {new Date(selectedReport.data.analyzedAt).toLocaleString()}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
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
                            title="Download Markdown Report"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Download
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
        <div className="min-h-screen flex bg-slate-950 text-white">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-5">
                <div>
                    <h1 className="text-xl font-bold text-blue-400 flex items-center gap-2 mb-8">
                        <Code2 className="w-6 h-6" /> AI Code Review
                    </h1>
                    <nav className="space-y-2">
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
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm px-4 py-2 transition"
                >
                    <LogOut className="w-4 h-4" /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10 max-w-5xl">
                <h2 className="text-3xl font-bold mb-2">Welcome, {userName}</h2>
                <p className="text-slate-400 mb-8">
                    Upload a .java file or paste a code snippet to run static analysis and AI-powered code reviews.
                </p>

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
                        {/* Tabs: Upload File vs Paste Snippet */}
                        <div className="flex gap-2 mb-6 border-b border-slate-800">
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
                                Upload Java File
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

                        {submitTab === "file" ? (
                            <form onSubmit={handleFileUpload} className="space-y-4">
                                <label className="block border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-12 text-center bg-slate-900/50 cursor-pointer transition">
                                    <input
                                        type="file"
                                        accept=".java"
                                        className="hidden"
                                        onChange={(e) => {
                                            setSelectedFile(e.target.files[0] || null);
                                            setLastSubmission(null);
                                            setSelectedReport(null);
                                            setStatus({ type: "", message: "" });
                                        }}
                                    />
                                    <Upload className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                                    <p className="text-lg font-medium mb-1">
                                        {selectedFile ? selectedFile.name : "Click to browse your .java file"}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        Only .java source files are supported
                                    </p>
                                </label>
                                <div className="flex items-center gap-3">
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
                                        placeholder="e.g., Main.java"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Java Code</label>
                                    <textarea
                                        rows={12}
                                        value={codeContent}
                                        onChange={(e) => {
                                            setCodeContent(e.target.value);
                                            setLastSubmission(null);
                                        }}
                                        placeholder={`public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}`}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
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

                        {/* Instant Analysis Report right on New Review page */}
                        {renderReportCard()}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Analysis Report Card in History */}
                        {renderReportCard()}

                        {/* Search Bar */}
                        <div className="relative">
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

                        {/* Submission List */}
                        <div className="space-y-3">
                            {(() => {
                                const filteredHistory = history.filter((item) =>
                                    item.fileName.toLowerCase().includes(searchQuery.toLowerCase())
                                );

                                if (history.length === 0) {
                                    return (
                                        <p className="text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                                            No submissions yet. Upload a .java file or paste a snippet in "New Review".
                                        </p>
                                    );
                                }

                                if (filteredHistory.length === 0) {
                                    return (
                                        <p className="text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                                            No submissions found matching "{searchQuery}".
                                        </p>
                                    );
                                }

                                return filteredHistory.map((item) => (
                                    <div
                                        key={item.id}
                                        className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FileCode className="w-5 h-5 text-blue-400" />
                                            <div>
                                                <p className="font-medium text-sm">{item.fileName}</p>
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
                                ));
                            })()}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}