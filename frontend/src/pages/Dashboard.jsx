import { useNavigate } from "react-router-dom";
import { Code2, Upload, History, LogOut } from "lucide-react";

export default function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || '{"name":"Developer"}');

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex bg-slate-950 text-white">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col justify-between">
                <div>
                    <div className="flex items-center gap-2 text-blue-400 font-bold text-lg mb-8">
                        <Code2 className="w-6 h-6" />
                        <span>AI Code Review</span>
                    </div>
                    <nav className="space-y-2">
                        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-blue-600/20 text-blue-400 font-medium">
                            <Upload className="w-4 h-4" />
                            <span>New Review</span>
                        </div>
                        <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800 cursor-pointer">
                            <History className="w-4 h-4" />
                            <span>Review History</span>
                        </div>
                    </nav>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition text-sm"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10">
                <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}</h1>
                <p className="text-slate-400 mb-8">
                    Upload a Java file to run Checkstyle, PMD, SpotBugs, and AI-powered reviews.
                </p>

                <div className="border-2 border-dashed border-slate-700 rounded-xl p-12 text-center bg-slate-900/50">
                    <Upload className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                    <p className="text-lg font-medium mb-1"> Upload Files</p>
                    <p className="text-sm text-slate-400">Drag & drop or browse your `.java` source files here.</p>
                </div>
            </main>
        </div>
    );
}