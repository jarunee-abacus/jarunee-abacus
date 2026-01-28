// Game state
const state = {
    score: 0,
    streak: 0,
    bestStreak: 0,
    currentPuzzle: null,
    hintUsed: false,
    isLoading: false,
    answered: false
};

// DOM Elements
const elements = {
    emojiDisplay: document.getElementById('emoji-display'),
    categoryBadge: document.getElementById('category-badge'),
    hintBtn: document.getElementById('hint-btn'),
    hintText: document.getElementById('hint-text'),
    answerForm: document.getElementById('answer-form'),
    answerInput: document.getElementById('answer-input'),
    submitBtn: document.getElementById('submit-btn'),
    resultDisplay: document.getElementById('result-display'),
    nextBtn: document.getElementById('next-btn'),
    skipBtn: document.getElementById('skip-btn'),
    scoreEl: document.getElementById('score'),
    streakEl: document.getElementById('streak'),
    bestStreakEl: document.getElementById('best-streak'),
    confettiContainer: document.getElementById('confetti-container')
};

// Load saved stats from localStorage
function loadStats() {
    const saved = localStorage.getItem('emojiQuizStats');
    if (saved) {
        const stats = JSON.parse(saved);
        state.score = stats.score || 0;
        state.bestStreak = stats.bestStreak || 0;
        updateDisplay();
    }
}

// Save stats to localStorage
function saveStats() {
    localStorage.setItem('emojiQuizStats', JSON.stringify({
        score: state.score,
        bestStreak: state.bestStreak
    }));
}

// Update score display
function updateDisplay() {
    elements.scoreEl.textContent = state.score;
    elements.streakEl.textContent = state.streak;
    elements.bestStreakEl.textContent = state.bestStreak;
}

// Show loading state
function showLoading() {
    state.isLoading = true;
    elements.emojiDisplay.innerHTML = '<div class="loading-spinner"></div>';
    elements.categoryBadge.textContent = 'Loading...';
    elements.hintBtn.disabled = true;
    elements.hintText.classList.remove('visible');
    elements.hintText.textContent = '';
    elements.answerInput.disabled = true;
    elements.submitBtn.disabled = true;
    elements.skipBtn.disabled = true;
    elements.nextBtn.style.display = 'none';
    elements.resultDisplay.textContent = '';
    elements.resultDisplay.className = 'result-display';
}

// Fetch new puzzle from API
async function fetchPuzzle() {
    showLoading();
    state.answered = false;
    state.hintUsed = false;
    elements.answerInput.value = '';

    try {
        const response = await fetch('/api/generate-puzzle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            state.currentPuzzle = data.puzzle;
            displayPuzzle();
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        console.error('Error fetching puzzle:', error);
        elements.emojiDisplay.textContent = 'Error loading puzzle';
        elements.categoryBadge.textContent = 'Error';
        setTimeout(fetchPuzzle, 2000);
    }
}

// Display the puzzle
function displayPuzzle() {
    state.isLoading = false;
    elements.emojiDisplay.textContent = state.currentPuzzle.emojis;
    elements.categoryBadge.textContent = state.currentPuzzle.category;
    elements.hintBtn.disabled = false;
    elements.answerInput.disabled = false;
    elements.submitBtn.disabled = false;
    elements.skipBtn.disabled = false;
    elements.answerInput.focus();
}

// Show hint
function showHint() {
    if (state.currentPuzzle && !state.hintUsed) {
        state.hintUsed = true;
        elements.hintText.textContent = state.currentPuzzle.hint;
        elements.hintText.classList.add('visible');
        elements.hintBtn.disabled = true;
    }
}

// Check answer
async function checkAnswer(userAnswer) {
    if (!state.currentPuzzle || state.answered) return;

    elements.submitBtn.disabled = true;
    elements.answerInput.disabled = true;

    try {
        const response = await fetch('/api/check-answer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userAnswer: userAnswer,
                correctAnswer: state.currentPuzzle.answer
            })
        });

        const data = await response.json();

        state.answered = true;

        if (data.correct) {
            handleCorrectAnswer(data.feedback);
        } else {
            handleIncorrectAnswer(data.feedback, data.correctAnswer);
        }
    } catch (error) {
        console.error('Error checking answer:', error);
        elements.submitBtn.disabled = false;
        elements.answerInput.disabled = false;
    }
}

// Handle correct answer
function handleCorrectAnswer(feedback) {
    state.streak++;
    // Award more points for not using hint
    const points = state.hintUsed ? 5 : 10;
    state.score += points;

    if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
    }

    updateDisplay();
    saveStats();

    elements.resultDisplay.textContent = `${feedback} +${points} points!`;
    elements.resultDisplay.className = 'result-display correct';

    elements.skipBtn.style.display = 'none';
    elements.nextBtn.style.display = 'block';

    createConfetti();
}

// Handle incorrect answer
function handleIncorrectAnswer(feedback, correctAnswer) {
    state.streak = 0;
    updateDisplay();
    saveStats();

    elements.resultDisplay.innerHTML = `${feedback}<br>The answer was: <strong>${correctAnswer}</strong>`;
    elements.resultDisplay.className = 'result-display incorrect';

    elements.skipBtn.style.display = 'none';
    elements.nextBtn.style.display = 'block';
}

// Skip current puzzle
function skipPuzzle() {
    if (state.currentPuzzle && !state.answered) {
        state.streak = 0;
        updateDisplay();
        saveStats();

        elements.resultDisplay.innerHTML = `Skipped!<br>The answer was: <strong>${state.currentPuzzle.answer}</strong>`;
        elements.resultDisplay.className = 'result-display incorrect';

        elements.skipBtn.style.display = 'none';
        elements.nextBtn.style.display = 'block';
    }
}

// Create confetti effect
function createConfetti() {
    const colors = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];
    const container = elements.confettiContainer;

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = Math.random() * 10 + 5 + 'px';
        container.appendChild(confetti);

        // Remove confetti after animation
        setTimeout(() => confetti.remove(), 3000);
    }
}

// Event listeners
elements.answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const answer = elements.answerInput.value.trim();
    if (answer) {
        checkAnswer(answer);
    }
});

elements.hintBtn.addEventListener('click', showHint);

elements.nextBtn.addEventListener('click', () => {
    elements.skipBtn.style.display = 'block';
    fetchPuzzle();
});

elements.skipBtn.addEventListener('click', skipPuzzle);

// Initialize game
loadStats();
fetchPuzzle();
