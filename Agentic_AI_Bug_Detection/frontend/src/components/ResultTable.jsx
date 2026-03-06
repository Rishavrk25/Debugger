import { Download } from "lucide-react";

export default function ResultTable({ history }) {
  if (!history || history.length === 0) return null;

  const handleDownload = () => {
    // Generate CSV content
    const headers = ["ID", "Bug Line", "Explanation"];
    const csvContent = [
      headers.join(","),
      ...history.map((row) => {
        // Escape quotes and commas in explanation
        const explanation = `"${row.explanation.replace(/"/g, '""')}"`;
        return `${row.id},${row.bug_line},${explanation}`;
      })
    ].join("\\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "bug_detection_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden mt-6">
      <div className="bg-slate-900 border-b border-slate-700 p-4 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
          Previous Results
        </h2>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 py-1.5 px-3 rounded-md transition-colors"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-800/50 text-xs uppercase text-slate-500 border-b border-slate-700">
            <tr>
              <th className="px-6 py-3 font-medium w-16">ID</th>
              <th className="px-6 py-3 font-medium w-32">Bug Line</th>
              <th className="px-6 py-3 font-medium">Explanation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {history.map((item, index) => (
              <tr key={index} className="hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-4 font-mono text-slate-300">{item.id}</td>
                <td className="px-6 py-4 font-mono">
                  <span className="bg-amber-500/20 text-amber-400 py-1 px-2 rounded">
                    Line {item.bug_line}
                  </span>
                </td>
                <td className="px-6 py-4 truncate max-w-xl text-slate-300" title={item.explanation}>
                  {item.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
