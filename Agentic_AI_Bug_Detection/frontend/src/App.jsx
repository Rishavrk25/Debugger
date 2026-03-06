import { useState } from "react";
import axios from "axios";
import { Play } from "lucide-react";
import Header from "./components/Header";
import CodeEditor from "./components/CodeEditor";
import ResultPanel from "./components/ResultPanel";
import ResultTable from "./components/ResultTable";

function App() {
  const [code, setCode] = useState("// Paste your C++ code snippet here\\n\\nint main() {\\n    return 0;\\n}\\n");
  const [correctCode, setCorrectCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);

  const handleDetectBug = async () => {
    if (!code.trim()) {
      setError("Please provide some code to analyze.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const response = await axios.post("http://localhost:8000/detect-bug", {
        code: code,
        correct_code: correctCode, // optional, for improved detector accuracy if they have it
      });

      const { bug_line, explanation, corrected_code } = response.data;
      
      const newResult = {
        id: `REQ-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        bug_line,
        explanation,
        corrected_code,
      };

      setCurrentResult(newResult);
      setHistory((prev) => [newResult, ...prev]);

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || err.message || "Failed to connect to the Agentic API."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-200 selection:bg-emerald-500/30">
      <Header />
      
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)] min-h-[600px]">
          
          {/* Left Column: Code Editor & Controls */}
          <div className="flex flex-col gap-4 h-full">
            <div className="flex-grow">
              <CodeEditor code={code} setCode={setCode} />
            </div>
            
            <button
              onClick={handleDetectBug}
              disabled={isLoading}
              className={`flex items-center justify-center gap-2 w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                isLoading 
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white hover:shadow-emerald-500/25 hover:-translate-y-0.5"
              }`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Play size={20} fill="currentColor" />
                  Detect Bug
                </>
              )}
            </button>
          </div>

          {/* Right Column: Results */}
          <div className="flex flex-col gap-6 h-full overflow-y-auto pr-2 pb-2 custom-scrollbar">
            <div className="flex-none min-h-[450px] flex flex-col">
              <ResultPanel 
                isLoading={isLoading} 
                result={currentResult} 
                error={error} 
              />
            </div>
            
            <div className="flex-grow">
              <ResultTable history={history} />
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}

export default App;
