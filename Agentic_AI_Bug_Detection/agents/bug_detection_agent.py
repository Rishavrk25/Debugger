class BugDetectionAgent:
    def __init__(self):
        pass

    def detect_bug(self, buggy_lines: list[str], correct_lines: list[str]) -> int:
        """
        Compares buggy code lines with correct code lines to find the first differing line.
        Returns the 1-indexed line number of the bug. Returns -1 if no differences found.
        """
        min_len = min(len(buggy_lines), len(correct_lines))
        
        for i in range(min_len):
            if buggy_lines[i].strip() != correct_lines[i].strip():
                return i + 1  # 1-indexed line number
                
        # If one snippet is just longer than the other, the bug is at the extra line
        if len(buggy_lines) != len(correct_lines):
            return min_len + 1
            
        return -1  # No differences found

if __name__ == "__main__":
    agent = BugDetectionAgent()
    buggy = ["int x = 5;", "x++;"]
    correct = ["double x = 5.0;", "x += 1.0;"]
    print(agent.detect_bug(buggy, correct))  # Expected output: 1
