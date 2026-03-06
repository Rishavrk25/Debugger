class ParserAgent:
    def __init__(self):
        pass

    def parse(self, code: str) -> list[str]:
        """
        Parses a raw code snippet string into a list of lines.
        """
        if not isinstance(code, str):
            code = str(code)
            
        lines = code.split('\n')
        # preserve empty lines and original spacing as line numbers might be important
        return lines

if __name__ == "__main__":
    agent = ParserAgent()
    snippet = "int main() {\n    return 0;\n}"
    print(agent.parse(snippet))
