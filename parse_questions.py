import re
import json

file_path = "d:\\0)Projects\\fatomaa\\ReyadaAmal\\New Text Document.txt"
output_path = "d:\\0)Projects\\fatomaa\\ReyadaAmal\\questions.js"

with open(file_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

questions = []
current_question = None

question_pattern = re.compile(r'^(?:Q?\d+[\.\)]\s*)(.*)$')
option_pattern = re.compile(r'^([A-Da-d])[\.\)]\s*(.*)$')
answer_pattern = re.compile(r'^(?:Correct Answer|✅ Answer):\s*([A-Da-d])', re.IGNORECASE)

for line in lines:
    line = line.strip()
    if not line:
        continue
        
    # check for answer first
    ans_match = answer_pattern.search(line)
    if ans_match:
        if current_question:
            current_question["correct"] = ans_match.group(1).upper()
            questions.append(current_question)
            current_question = None
        continue
        
    # Check if a line defines an answer with a checkmark inline
    # like "b) Venture life cycle &amp; product life cycle ✅"
    if "✅" in line and current_question:
        opt_match = option_pattern.match(line.replace("✅", "").strip())
        if opt_match:
            letter = opt_match.group(1).upper()
            text = opt_match.group(2).strip()
            current_question["options"].append({"id": letter, "text": text})
            current_question["correct"] = letter
            continue
            
    # Check for options
    opt_match = option_pattern.match(line)
    if opt_match:
        if current_question:
            letter = opt_match.group(1).upper()
            text = opt_match.group(2).strip()
            current_question["options"].append({"id": letter, "text": text})
        continue
        
    # Check for question start
    # To distinguish a question from just any text, we check for number then dot/paren.
    # Like "1. What is..." or "Q1. What is..." or "2) What is..."
    q_match = re.match(r'^(?:Q?\d+[\.\)]\s+)(.*)$', line)
    if q_match:
        if current_question and current_question.get("options") and current_question.get("correct"):
            questions.append(current_question)
        
        current_question = {
            "id": len(questions) + 1,
            "question": q_match.group(1),
            "options": [],
            "correct": None
        }
    else:
        # It might be a continuation of the question text
        if current_question and len(current_question["options"]) == 0:
            current_question["question"] += " " + line

# Add the last question if not already added
if current_question and current_question.get("options") and current_question.get("correct"):
    questions.append(current_question)

with open(output_path, "w", encoding="utf-8") as f:
    f.write("const questionsData = " + json.dumps(questions, indent=2, ensure_ascii=False) + ";\n")

print(f"Extracted {len(questions)} questions.")
