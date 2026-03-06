import { Bug } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-slate-800 border-b border-slate-700 p-4">
      <div className="container mx-auto flex items-center gap-3">
        <div className="bg-emerald-500 p-2 rounded-lg">
          <Bug className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Agentic AI Bug Detection System
          </h1>
          <p className="text-sm text-slate-400">
            Powered by Automated Code Analysis and MCP
          </p>
        </div>
      </div>
    </header>
  );
}
