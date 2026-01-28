# Emoji Quiz Game

An endless fun quiz game where you guess sayings, idioms, movie titles, and more from their emoji translations! Powered by Claude AI.

## Features

- **Endless Gameplay**: Claude AI generates unique emoji puzzles on the fly
- **No Repeats**: The game tracks used sayings to ensure fresh puzzles every time
- **Smart Answer Checking**: Claude evaluates your answers, accepting close matches and alternative phrasings
- **Hint System**: Stuck? Use the hint button for a subtle clue (costs fewer points)
- **Score & Streak Tracking**: Earn points and build streaks, with stats saved locally
- **Categories**: Puzzles include idioms, proverbs, movies, songs, books, quotes, and phrases

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- An Anthropic API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set your Anthropic API key as an environment variable:
   ```bash
   export ANTHROPIC_API_KEY=your_api_key_here
   ```

4. Start the server:
   ```bash
   npm start
   ```

5. Open your browser to `http://localhost:3000`

## How to Play

1. Look at the emoji display and try to guess what saying, idiom, or title it represents
2. Type your guess in the input field and click "Guess"
3. If you're stuck, click "Show Hint" for a clue
4. Correct answers earn 10 points (5 if you used a hint)
5. Build streaks for consecutive correct answers
6. Click "Next Puzzle" to continue playing endlessly!

## API Endpoints

- `POST /api/generate-puzzle` - Generate a new emoji puzzle
- `POST /api/check-answer` - Check if an answer is correct
- `POST /api/reset` - Clear the used sayings (reset for fresh puzzles)
- `GET /api/stats` - Get game statistics

## Tech Stack

- **Backend**: Node.js with Express
- **AI**: Claude API (Anthropic)
- **Frontend**: Vanilla HTML, CSS, JavaScript
