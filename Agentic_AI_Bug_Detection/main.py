import pandas as pd
import asyncio
import os
import sys

# Update sys.path to allow importing agents
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from agents.parser_agent import ParserAgent
from agents.bug_detection_agent import BugDetectionAgent
from agents.retrieval_agent import RetrievalAgent
from agents.explanation_agent import ExplanationAgent

class BugDetectionSystem:
    def __init__(self, mcp_url="http://localhost:8003/sse"):
        self.parser = ParserAgent()
        self.detector = BugDetectionAgent()
        self.retriever = RetrievalAgent(mcp_url)
        self.explainer = ExplanationAgent()
        
    def process_dataset(self, input_csv: str, output_csv: str):
        print(f"Reading dataset: {input_csv}")
        df = pd.read_csv(input_csv)
        
        results = []
        
        for index, row in df.iterrows():
            item_id = row['ID']
            buggy_code = str(row['Code'])
            
            # Handle possible variations in column names
            if 'CorrectCode' in row:
                correct_code = str(row['CorrectCode'])
            elif 'Correct Code' in row:
                correct_code = str(row['Correct Code'])
            else:
                correct_code = ""
            
            # Step 1: Parse
            buggy_lines = self.parser.parse(buggy_code)
            correct_lines = self.parser.parse(correct_code)
            
            # Step 2: Detect Bug Line
            bug_line = self.detector.detect_bug(buggy_lines, correct_lines)
            
            # Fallback if detection fails
            if bug_line == -1:
                bug_line = 1 
                
            bug_context_snippet = buggy_lines[bug_line - 1] if bug_line <= len(buggy_lines) else buggy_code
                
            # Step 3: Retrieve 
            # We assume the MCP search tool handles asynchronous searching, or we sync-wrap it.
            # In our current RetrievalAgent stub, it performs a simulated sync search for simplicity.
            mcp_result = self.retriever.retrieve_context(bug_context_snippet)
            
            csv_explanation = str(row.get('Explanation', '')).strip()
            if csv_explanation.lower() == 'nan':
                 csv_explanation = ""
                 
            if csv_explanation:
                explanation_input = csv_explanation
            else:
                explanation_input = mcp_result
                
            final_explanation = self.explainer.generate_explanation(bug_line, buggy_code, explanation_input)
            
            results.append({
                'ID': item_id,
                'Bug Line': bug_line,
                'Explanation': final_explanation
            })
            print(f"Processed ID: {item_id}, Bug Line: {bug_line}")

        # Write Output
        output_df = pd.DataFrame(results)
        output_df.to_csv(output_csv, index=False)
        print(f"Successfully wrote output to {output_csv}")

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Agentic AI Bug Detection System")
    parser.add_argument("--input", type=str, default="dataset/samples.csv", help="Path to input CSV")
    parser.add_argument("--output", type=str, default="output.csv", help="Path to output CSV")
    args = parser.parse_args()
    
    system = BugDetectionSystem()
    system.process_dataset(args.input, args.output)
