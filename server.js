const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const client = new Anthropic();

// Track used sayings to prevent repeats (in-memory for simplicity)
const usedSayings = new Set();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Generate a new emoji puzzle
app.post('/api/generate-puzzle', async (req, res) => {
    try {
        const excludeList = Array.from(usedSayings).slice(-50).join(', ');

        const prompt = `You are an emoji quiz game master. Generate a fun puzzle where you translate a common saying, idiom, phrase, movie title, song title, or famous quote into emojis.

${excludeList ? `DO NOT use any of these sayings (they've already been used): ${excludeList}` : ''}

Requirements:
1. Pick a well-known saying, idiom, proverb, movie title, book title, song title, or famous quote
2. Translate it creatively into 2-8 emojis that represent the meaning or words
3. The emoji translation should be clever but guessable
4. Vary the difficulty - some easy, some medium, some challenging

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks):
{"saying": "the original saying/phrase", "emojis": "the emoji translation", "hint": "a subtle hint without giving it away", "category": "one of: idiom, proverb, movie, song, book, quote, phrase"}

Examples of good puzzles:
- "Time flies" -> "⏰🪰"
- "The Lion King" -> "🦁👑"
- "Break a leg" -> "💔🦵"
- "Raining cats and dogs" -> "🌧️🐱🐕"`;

        const message = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 256,
            messages: [
                { role: 'user', content: prompt }
            ]
        });

        const responseText = message.content[0].text.trim();

        // Parse the JSON response
        let puzzle;
        try {
            puzzle = JSON.parse(responseText);
        } catch (parseError) {
            // Try to extract JSON if wrapped in other text
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                puzzle = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('Failed to parse puzzle response');
            }
        }

        // Add to used sayings
        usedSayings.add(puzzle.saying.toLowerCase());

        res.json({
            success: true,
            puzzle: {
                emojis: puzzle.emojis,
                hint: puzzle.hint,
                category: puzzle.category,
                answer: puzzle.saying
            }
        });
    } catch (error) {
        console.error('Error generating puzzle:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate puzzle. Please try again.'
        });
    }
});

// Check answer endpoint
app.post('/api/check-answer', async (req, res) => {
    const { userAnswer, correctAnswer } = req.body;

    if (!userAnswer || !correctAnswer) {
        return res.status(400).json({ success: false, error: 'Missing answer data' });
    }

    try {
        // Use Claude to check if the answer is close enough
        const message = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 100,
            messages: [
                {
                    role: 'user',
                    content: `You're judging an emoji quiz game. The correct answer is "${correctAnswer}". The player guessed "${userAnswer}".

Is the player's answer correct or close enough to be accepted? Consider:
- Exact matches (case-insensitive)
- Minor spelling variations
- Shortened versions that capture the essence
- Common alternative phrasings of the same saying

Respond with ONLY valid JSON: {"correct": true/false, "feedback": "brief encouraging feedback"}`
                }
            ]
        });

        const responseText = message.content[0].text.trim();
        let result;
        try {
            result = JSON.parse(responseText);
        } catch {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                result = JSON.parse(jsonMatch[0]);
            } else {
                // Fallback to simple comparison
                const isCorrect = userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
                result = { correct: isCorrect, feedback: isCorrect ? 'Correct!' : 'Not quite!' };
            }
        }

        res.json({
            success: true,
            correct: result.correct,
            feedback: result.feedback,
            correctAnswer: correctAnswer
        });
    } catch (error) {
        console.error('Error checking answer:', error);
        // Fallback to simple string comparison
        const isCorrect = userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
        res.json({
            success: true,
            correct: isCorrect,
            feedback: isCorrect ? 'Correct!' : 'Not quite, try again!',
            correctAnswer: correctAnswer
        });
    }
});

// Clear used sayings (for testing/reset)
app.post('/api/reset', (req, res) => {
    usedSayings.clear();
    res.json({ success: true, message: 'Game reset successfully' });
});

// Get stats
app.get('/api/stats', (req, res) => {
    res.json({
        totalPuzzlesPlayed: usedSayings.size
    });
});

app.listen(PORT, () => {
    console.log(`🎮 Emoji Quiz Game running at http://localhost:${PORT}`);
});
