import { AlertCircle, CheckCircle2 } from "lucide-react";
import Editor from "@monaco-editor/react";

export default function ResultPanel({ isLoading, result, error }) {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 flex flex-col items-center justify-center h-full min-h-[300px] shadow-xl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mb-4"></div>
        <p className="text-slate-400">Agents are analyzing the code...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-6 shadow-xl">
        <div className="flex items-center gap-3 text-red-400 font-semibold mb-2">
          <AlertCircle size={20} />
          <h3>Analysis Error</h3>
        </div>
        <p className="text-red-200/80 text-sm whitespace-pre-wrap">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 flex flex-col items-center justify-center h-full min-h-[300px] shadow-xl opacity-60">
        <CheckCircle2 size={48} className="text-slate-600 mb-4" />
        <p className="text-slate-400 text-center">
          Enter C++ code and click Detect Bug to see the results here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl border border-emerald-500/30 overflow-hidden shadow-[0_0_15px_rgba(16,185,129,0.15)] h-full flex flex-col">
      <div className="bg-slate-900 border-b border-emerald-900 p-3 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
          <AlertCircle size={16} />
          Detection Results
        </h2>
      </div>
      <div className="p-6 flex-grow flex flex-col gap-6">
        <div>
          <h3 className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">
            Bug Location
          </h3>
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 inline-flex items-center gap-3">
            <span className="text-slate-400 font-mono">Line:</span>
            <span className="text-3xl font-bold text-amber-400">{result.bug_line}</span>
          </div>
        </div>

        <div>
          <h3 className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">
            AI Explanation & Context
          </h3>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-slate-700 text-slate-300 leading-relaxed max-h-[150px] overflow-y-auto">
            {result.explanation}
          </div>
        </div>

        {result.corrected_code && (
          <div className="flex-grow flex flex-col min-h-[200px]">
            <h3 className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">
              Corrected Code
            </h3>
            <div className="rounded-lg overflow-hidden border border-emerald-500/30 flex-grow pt-2 bg-[#1e1e1e]">
              <Editor
                height="100%"
                defaultLanguage="cpp"
                theme="vs-dark"
                value={result.corrected_code}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  padding: { top: 8 }
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
