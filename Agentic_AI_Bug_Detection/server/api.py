from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys
import os

# Ensure the agents can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agents.parser_agent import ParserAgent
from agents.bug_detection_agent import BugDetectionAgent
from agents.retrieval_agent import RetrievalAgent
from agents.explanation_agent import ExplanationAgent

app = FastAPI(title="Agentic AI Bug Detection API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate agents once globally to avoid overhead per request
parser = ParserAgent()
detector = BugDetectionAgent()
retriever = RetrievalAgent(mcp_url="http://localhost:8003/sse")
explainer = ExplanationAgent()


class CodeRequest(BaseModel):
    code: str
    correct_code: str = "" # Optional, if the user provides it or the system works without it

class BugResponse(BaseModel):
    bug_line: int
    explanation: str
    corrected_code: str = ""

@app.post("/detect-bug", response_model=BugResponse)
async def detect_bug(request: CodeRequest):
    # Step 1: Parse
    buggy_lines = parser.parse(request.code)
    correct_lines = parser.parse(request.correct_code) if request.correct_code else []
    
    # Step 2: Detect Bug Line
    if request.correct_code:
        bug_line = detector.detect_bug(buggy_lines, correct_lines)
        corrected_code = request.correct_code
    else:
        # Improved heuristic fallback if no correct code is provided
        # Specifically targeting missing semicolons or common simple errors for MVP demonstration
        bug_line = 1
        corrected_lines_copy = list(buggy_lines)
        
        for i, line in enumerate(buggy_lines):
            stripped = line.strip()
            # Simple heuristic: if line contains statements but no semicolon at the end
            # (ignoring blocks, includes, conditionals, empty lines)
            if stripped and not stripped.endswith(';') and not stripped.endswith('{') and not stripped.endswith('}') and not stripped.startswith('#') and not stripped.startswith('//') and "main" not in stripped and "if" not in stripped and "for" not in stripped and "while" not in stripped:
               bug_line = i + 1
               # Auto-correct by appending semicolon to the line, stripping any Windows carriage returns
               corrected_lines_copy[i] = line.rstrip('\r') + ";"
               break
               
        corrected_code = "\n".join(corrected_lines_copy)
               
    if bug_line == -1:
        bug_line = 1
        corrected_code = request.code # No changes identified
        
    # Get snippet for context retrieval
    bug_context_snippet = buggy_lines[bug_line - 1] if 0 < bug_line <= len(buggy_lines) else request.code
    
    # Step 3: Retrieve 
    mcp_result = retriever.retrieve_context(bug_context_snippet)
    
    # Step 4: Explain
    final_explanation = explainer.generate_explanation(bug_line, request.code, mcp_result)
    
    return BugResponse(
        bug_line=bug_line,
        explanation=final_explanation,
        corrected_code=corrected_code
    )

if __name__ == "__main__":
    import uvicorn
    # If run directly
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
