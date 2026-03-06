class ExplanationAgent:
    def __init__(self):
        pass

    def generate_explanation(self, bug_line: int, code: str, context: str) -> str:
        """
        Generates a human-readable explanation based on the code, bug line, and retrieved context.
        """
        # In a full LLM system, this would prompt an LLM.
        # For this requirement, we will structure the explanation based on the context dataset.
        
        if context and context.strip() != "":
            cleaned = context.replace("Retrieved context:", "Relevant code snippet:").strip()
            # Ensure it ends with punctuation for readability
            if cleaned and not cleaned[-1] in ".!?":
                cleaned += "."
            return f"Issue at Line {bug_line} - {cleaned}"
        else:
            return f"Issue at Line {bug_line} - Please review this section for potential syntax or logic errors."

if __name__ == "__main__":
    agent = ExplanationAgent()
    print(agent.generate_explanation(1, "int x = 5;", "Variable declaration type error."))
