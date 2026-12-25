# TypeSprint

[Try TypeSprint online](https://typesprint-steel.vercel.app/)

TypeSprint is a browser-based typing test I built with HTML, CSS, and JavaScript. It shows your speed and accuracy as you type, then lets you compare your result with your personal best.

## How to play

1. Choose a test length of **15, 30, 60, or 120 seconds**. The default is 30 seconds.
2. Click the typing area and start copying the displayed words. The timer starts when you type.
3. Watch your remaining time, words per minute (WPM), and accuracy as you go.
4. Review your final speed, accuracy, correct character count, and errors.
5. Select **Try again** for another round. To restart at any time, use **Restart** or press **Alt + R**.

## How scoring works
TypeSprint counts five correctly typed characters as one standard word. It rounds both scores to the nearest whole number.

- **WPM** = (correct characters ÷ 5) ÷ elapsed minutes
- **Accuracy** = (correct characters ÷ total typed characters) × 100

For example, typing 150 characters correctly out of 160 in 30 seconds gives you **60 WPM** and **94% accuracy**.

## Preferences and personal best

Switch between light and dark themes using the theme button. TypeSprint stores your theme and highest completed WPM in your browser using `localStorage`. Select **Clear record** to reset your best score.

## Run locally

Clone the repository and open the project folder.

```bash
git clone https://github.com/TanmayYadav463/TypeSprint.git
cd TypeSprint
```

Open `index.html` in your browser. The app runs without a build step, backend, or database.
