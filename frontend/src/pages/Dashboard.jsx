
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Upload, Code2, History, LogOut, FileCode, CheckCircle2, AlertCircle } from "lucide-react";

const API_BASE = "http://localhost:8080/api/submissions";

export default function Dashboard() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState("new"); // "new" | "history"
    const [submitTab, setSubmitTab] = useState("file"); // "file" | "snippet"

    // File upload state
    const [selectedFile, setSelectedFile] = useState(null);

    // Snippet state
    const [fileName, setFileName] = useState("Main.java");
    const [codeContent, setCodeContent] = useState("");

    // Feedback & History state
    const [status, setStatus] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);

    const userEmail = localStorage.getItem("userEmail") || "guest@example.com";
    const userName = localStorage.getItem("userName") || "Jigyasa";

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`${API_BASE}/history`, {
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

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("userEmail", userEmail);

        try {
            await axios.post(`${API_BASE}/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setStatus({ type: "success", message: `"${selectedFile.name}" uploaded & saved to Supabase!` });
            setSelectedFile(null);
        } catch (err) {
            const msg = typeof err.response?.data === "string" ? err.response.data : "Upload failed.";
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

        try {
            await axios.post(`${API_BASE}/snippet`, {
                fileName: fileName.trim() || "Snippet.java",
                codeContent,
                userEmail,
            });
            setStatus({ type: "success", message: `Snippet "${fileName || "Snippet.java"}" saved to Supabase!` });
            setCodeContent("");
        } catch (err) {
            const msg = typeof err.response?.data === "string" ? err.response.data : "Submission failed.";
            setStatus({ type: "error", message: msg });
        } finally {
            setLoading(false);
        }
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
                            onClick={() => { setActiveNav("new"); setStatus({ type: "", message: "" }); }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                                activeNav === "new" ? "bg-blue-600/20 text-blue-400" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            }`}
                        >
                            <Upload className="w-4 h-4" /> New Review
                        </button>
                        <button
                            onClick={() => setActiveNav("history")}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                                activeNav === "history" ? "bg-blue-600/20 text-blue-400" : "text-slate-400 hover:bg-slate-800 hover:text-white"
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
            <main className="flex-1 p-10 max-w-4xl">
                <h2 className="text-3xl font-bold mb-2">Welcome, {userName}</h2>
                <p className="text-slate-400 mb-8">
                    Upload a `.java` file or paste a code snippet to save and run AI-powered code reviews.
                </p>

                {activeNav === "new" ? (
                    <div>
                        {/* Tabs: Upload File vs Paste Snippet */}
                        <div className="flex gap-2 mb-6 border-b border-slate-800">
                            <button
                                onClick={() => { setSubmitTab("file"); setStatus({ type: "", message: "" }); }}
                                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                    submitTab === "file"
                                        ? "border-blue-500 text-blue-400"
                                        : "border-transparent text-slate-400 hover:text-white"
                                }`}
                            >
                                Upload Java File
                            </button>
                            <button
                                onClick={() => { setSubmitTab("snippet"); setStatus({ type: "", message: "" }); }}
                                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                    submitTab === "snippet"
                                        ? "border-blue-500 text-blue-400"
                                        : "border-transparent text-slate-400 hover:text-white"
                                }`}
                            >
                                Paste Code Snippet
                            </button>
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
                                {status.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                {status.message}
                            </div>
                        )}

                        {submitTab === "file" ? (
                            <form onSubmit={handleFileUpload} className="space-y-4">
                                <label className="block border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-12 text-center bg-slate-900/50 cursor-pointer transition">
                                    <input
                                        type="file"
                                        accept=".java"
                                        className="hidden"
                                        onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                                    />
                                    <Upload className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                                    <p className="text-lg font-medium mb-1">
                                        {selectedFile ? selectedFile.name : "Click to browse your .java file"}
                                    </p>
                                    <p className="text-sm text-slate-400">Only `.java` source files are supported</p>
                                </label>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                >
                                    {loading ? "Uploading..." : "Upload & Save Code"}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleSnippetSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">File Name</label>
                                    <input
                                        type="text"
                                        value={fileName}
                                        onChange={(e) => setFileName(e.target.value)}
                                        placeholder="e.g., Main.java"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Java Code</label>
                                    <textarea
                                        rows={12}
                                        value={codeContent}
                                        onChange={(e) => setCodeContent(e.target.value)}
                                        placeholder="public class Main {&#10;    public static void main(String[] args) {&#10;        System.out.println(&quot;Hello World&quot;);&#10;    }&#10;}"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                >
                                    {loading ? "Submitting..." : "Submit Snippet"}
                                </button>
                            </form>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {history.length === 0 ? (
                            <p className="text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                                No submissions yet. Upload a `.java` file or paste a snippet in "New Review".
                            </p>
                        ) : (
                            history.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <FileCode className="w-5 h-5 text-blue-400" />
                                        <div>
                                            <p className="font-medium text-sm">{item.fileName}</p>
                                            <p className="text-xs text-slate-400">
                                                {item.submissionType} • {new Date(item.submittedAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Saved
                  </span>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}