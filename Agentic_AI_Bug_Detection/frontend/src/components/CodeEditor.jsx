import Editor from "@monaco-editor/react";
import { UploadCloud } from "lucide-react";

import Papa from 'papaparse';

export default function CodeEditor({ code, setCode }) {
  const handleEditorChange = (value) => {
    setCode(value);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.name.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          complete: (results) => {
            if (results.data && results.data.length > 0) {
              const firstRow = results.data[0];
              // Try to find a Code column, or fallback to the first column
              const codeContent = firstRow.Code || firstRow.code || Object.values(firstRow)[0] || "";
              setCode(codeContent);
            }
          },
          error: (error) => {
            console.error('Error parsing CSV:', error);
            alert('Failed to parse CSV file.');
          }
        });
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          setCode(e.target.result);
        };
        reader.readAsText(file);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
      <div className="bg-slate-900 border-b border-slate-700 p-3 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          C++ Source Code
        </h2>
        <div>
          <label className="cursor-pointer text-xs flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-md transition-colors text-slate-200">
            <UploadCloud size={14} />
            Upload File
            <input 
              type="file" 
              accept=".cpp,.c,.h,.txt,.csv" 
              className="hidden" 
              onChange={handleFileUpload} 
            />
          </label>
        </div>
      </div>
      <div className="flex-grow relative">
        <Editor
          height="100%"
          defaultLanguage="cpp"
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            padding: { top: 16 },
          }}
          loading={<div className="text-slate-500 p-4">Loading editor...</div>}
        />
      </div>
    </div>
  );
}
