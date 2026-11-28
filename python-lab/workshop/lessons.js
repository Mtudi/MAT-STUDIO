export const lessons = [
  {
    id: "lesson-01",
    number: "01",
    level: "FOUNDATIONS",
    title: "Your first Python program",
    description: "Make the computer follow your first instructions.",
    conceptTitle: "Start with print()",
    conceptText: "The print() function displays information. Change the values, then run the code to see what happens.",
    challenge: "Change the name and age. Add a line that prints your age next year.",
    fileName: "lesson_01.py",
    starter: 'name = "Matudi"\nage = 22\n\nprint("Hello, Python!")\nprint("My name is", name)\nprint("Next year I will be", age + 1)',
    check: 'assert isinstance(name, str), "Create a text variable called name."\nassert isinstance(age, int), "Create a whole-number variable called age."\nassert age >= 0, "Age should not be negative."',
    checkLabel: "Your name and age variables are ready."
  },
  {
    id: "lesson-02",
    number: "02",
    level: "DATA TYPES",
    title: "Numbers and data types",
    description: "Store values, calculate with them, and inspect their types.",
    conceptTitle: "Values have types",
    conceptText: "Text (str), whole numbers (int), decimal numbers (float), and True/False values (bool) behave differently.",
    challenge: "Create price and quantity, calculate total, and print the result.",
    fileName: "lesson_02.py",
    starter: 'price = 12.5\nquantity = 3\ntotal = price * quantity\n\nprint("Total:", total)\nprint("Type:", type(total).__name__)',
    check: 'assert "price" in globals() and isinstance(price, (int, float)), "Create price as a number."\nassert "quantity" in globals() and isinstance(quantity, int), "Create quantity as a whole number."\nassert "total" in globals() and total == price * quantity, "Calculate total = price * quantity."',
    checkLabel: "Your total calculation is correct."
  },
  {
    id: "lesson-03",
    number: "03",
    level: "DECISIONS",
    title: "Make decisions with if",
    description: "Teach your program to choose what happens next.",
    conceptTitle: "Programs can make decisions",
    conceptText: "An if statement checks a condition. Python runs the indented block only when the condition is True.",
    challenge: "Set a score and assign result to passed or retry using an if/else statement.",
    fileName: "lesson_03.py",
    starter: 'score = 85\n\nif score >= 50:\n    result = "passed"\nelse:\n    result = "retry"\n\nprint("Result:", result)',
    check: 'assert "score" in globals() and isinstance(score, (int, float)), "Create a numeric score."\nassert "result" in globals(), "Create result using an if/else statement."\nassert result in ("passed", "retry"), "Set result to passed or retry."',
    checkLabel: "Your decision logic works."
  },
  {
    id: "lesson-04",
    number: "04",
    level: "INTERACTION",
    title: "Ask the user with input()",
    description: "Make your program respond to information typed by a person.",
    conceptTitle: "Programs can ask questions",
    conceptText: "input() pauses your program until you provide a value. It returns text, so convert it with int() or float() when you need a number.",
    challenge: "Ask for a name, then greet that person. Try your own name before checking the challenge.",
    fileName: "lesson_04.py",
    starter: 'name = input("What is your name? ")\n\nprint(f"Hello, {name}!")',
    check: 'assert "name" in globals() and isinstance(name, str) and name.strip(), "Enter a name using input()."',
    checkLabel: "Your program collected a name and greeted the user."
  }
];