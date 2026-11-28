# Lesson 01 — Your first Python program

**Goal:** understand what a Python program is, run one, and change it safely.

## 1. What is Python?

Python is a programming language. You write instructions in a text file, and the Python interpreter executes those instructions from top to bottom.

A file ending in `.py` is a Python source file.

## 2. First program

Create a file named `hello.py` and put this in it:

```python
print("Hello, world!")
print("I am learning Python.")
print(2 + 3)
```

Expected output:

```text
Hello, world!
I am learning Python.
5
```

`print(...)` displays a value. Text goes inside quotes. Python can also calculate numbers.

## 3. Variables

A variable is a name that refers to a value:

```python
name = "Matudi"
age = 22

print(name)
print(age)
print("Next year:", age + 1)
```

The equals sign here means assignment: store the value on the right under the name on the left. It is not a claim that two mathematical expressions are equal.

## 4. Basic value types

```python
name = "Matudi"       # str: text
age = 22              # int: whole number
height = 1.80         # float: decimal number
is_learning = True    # bool: True or False
```

Use `type(value)` to inspect a value's type:

```python
print(type(name))
print(type(age))
```

## 5. Your first mini-project

Build a tiny profile printer:

```python
name = "Matudi"
city = "Kut"
goal = "Become able to build Python applications"

print("=== MY PYTHON PROFILE ===")
print("Name:", name)
print("City:", city)
print("Goal:", goal)
```

Change the values and run it again.

## 6. Practice — do these without copying the solution

1. Print your favourite number.
2. Store two numbers in variables and print their sum.
3. Store a first name and a city, then print one sentence using both.
4. Change the age variable and print the age you will be next year.

## 7. Check your understanding

You should be able to explain, in your own words:
- What does `print()` do?
- What is a variable?
- What is the difference between `"22"` and `22`?
- Why does `age + 1` work when age is a number?

## Completion check

Lesson 01 is complete when you can create and run the program, change its values, predict its output, and explain the four questions above. If something fails, share the exact error; do not hide it or randomly change code.

**Next:** input from the user, converting text to numbers, and building a simple interactive calculator.
