let allQuestions = [];
let filteredQuestions = [];
let currentIndex = 0;
let score = 0;
let streak = 0;
let answered = {};
let isAnswered = false;

// Questions will be loaded from data.js

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    allQuestions = JSON.parse(JSON.stringify(QUESTIONS_ARRAY));
    filteredQuestions = [...allQuestions];
    
    document.getElementById('totalCount').textContent = allQuestions.length;
    document.getElementById('totalNum').textContent = filteredQuestions.length;
    
    displayQuestion();
    updateProgress();
});

// Display current question
function displayQuestion() {
    if (filteredQuestions.length === 0) {
        document.querySelector('.question-section').innerHTML = '<p style="text-align: center; color: #b0b0b0;">No questions available</p>';
        return;
    }

    const question = filteredQuestions[currentIndex];
    isAnswered = answered[currentIndex] !== undefined;

    // Update question number and text
    document.getElementById('qNumber').textContent = currentIndex + 1;
    document.getElementById('currentNum').textContent = currentIndex + 1;
    document.getElementById('questionText').textContent = question.question;

    // Display options
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';

    question.options.forEach((option) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';

        // Add correct/incorrect classes if answered
        if (isAnswered) {
            optionDiv.classList.add('disabled');
            if (option.key === question.correct_answer) {
                optionDiv.classList.add('correct');
            }
            if (option.key === answered[currentIndex] && option.key !== question.correct_answer) {
                optionDiv.classList.add('incorrect');
            }
        }

        optionDiv.innerHTML = `
            <div class="option-letter">${option.key.toUpperCase()}</div>
            <div class="option-text">${option.text}</div>
            ${isAnswered && option.key === question.correct_answer ? '<div class="option-icon">✓</div>' : ''}
            ${isAnswered && option.key === answered[currentIndex] && option.key !== question.correct_answer ? '<div class="option-icon">✗</div>' : ''}
        `;

        if (!isAnswered) {
            optionDiv.style.cursor = 'pointer';
            optionDiv.addEventListener('click', () => selectAnswer(option.key));
        }

        optionsContainer.appendChild(optionDiv);
    });

    // Show/hide answer display
    const answerDisplay = document.getElementById('answerDisplay');
    if (isAnswered) {
        const userAnswer = answered[currentIndex];
        const isCorrect = userAnswer === question.correct_answer;
        
        let resultText = isCorrect ? 'Correct!' : 'Incorrect!';
        let explanation = `The correct answer is <strong>${question.correct_answer.toUpperCase()}</strong>: ${question.options.find(o => o.key === question.correct_answer).text}`;
        
        document.getElementById('answerResult').textContent = resultText;
        document.getElementById('answerResult').className = isCorrect ? 'answer-result correct' : 'answer-result incorrect';
        document.getElementById('answerExplanation').innerHTML = explanation;
        answerDisplay.style.display = 'block';
    } else {
        answerDisplay.style.display = 'none';
    }

    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentIndex === 0;
    document.getElementById('nextBtn').disabled = currentIndex === filteredQuestions.length - 1;

    updateProgress();
}

// Select answer
function selectAnswer(selectedKey) {
    if (isAnswered) return;

    const question = filteredQuestions[currentIndex];
    answered[currentIndex] = selectedKey;
    isAnswered = true;

    // Update score
    if (selectedKey === question.correct_answer) {
        score++;
        streak++;
    } else {
        streak = 0;
    }

    document.getElementById('scoreCount').textContent = score;
    document.getElementById('streakCount').textContent = streak;

    // Redisplay to show answer
    displayQuestion();
}

// Navigation
function nextQuestion() {
    if (currentIndex < filteredQuestions.length - 1) {
        currentIndex++;
        displayQuestion();
    }
}

function previousQuestion() {
    if (currentIndex > 0) {
        currentIndex--;
        displayQuestion();
    }
}

function skipQuestion() {
    if (currentIndex < filteredQuestions.length - 1) {
        currentIndex++;
        displayQuestion();
    }
}

function jumpToQuestion() {
    const input = document.getElementById('jumpInput');
    const num = parseInt(input.value);
    
    if (num >= 1 && num <= filteredQuestions.length) {
        currentIndex = num - 1;
        displayQuestion();
        input.value = '';
    } else {
        alert(`Please enter a number between 1 and ${filteredQuestions.length}`);
    }
}

// Filter and shuffle
document.getElementById('topicFilter').addEventListener('change', function(e) {
    const topic = e.target.value;
    
    if (topic === 'all') {
        filteredQuestions = [...allQuestions];
    } else {
        // Filter by category field
        filteredQuestions = allQuestions.filter(q => q.category === topic);
    }
    
    currentIndex = 0;
    answered = {};
    score = 0;
    streak = 0;
    document.getElementById('scoreCount').textContent = '0';
    document.getElementById('streakCount').textContent = '0';
    document.getElementById('totalNum').textContent = filteredQuestions.length;
    displayQuestion();
});

document.getElementById('shuffleBtn').addEventListener('click', function() {
    // Fisher-Yates shuffle
    for (let i = filteredQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [filteredQuestions[i], filteredQuestions[j]] = [filteredQuestions[j], filteredQuestions[i]];
    }
    
    currentIndex = 0;
    answered = {};
    score = 0;
    streak = 0;
    document.getElementById('scoreCount').textContent = '0';
    document.getElementById('streakCount').textContent = '0';
    displayQuestion();
});

document.getElementById('resetBtn').addEventListener('click', function() {
    if (confirm('Reset all progress?')) {
        currentIndex = 0;
        answered = {};
        score = 0;
        streak = 0;
        document.getElementById('scoreCount').textContent = '0';
        document.getElementById('streakCount').textContent = '0';
        displayQuestion();
    }
});

// Update progress bar
function updateProgress() {
    const total = filteredQuestions.length;
    const answered_count = Object.keys(answered).length;
    const percent = total > 0 ? Math.round((answered_count / total) * 100) : 0;
    
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressPercent').textContent = percent + '%';
}

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowRight') nextQuestion();
    if (e.key === 'ArrowLeft') previousQuestion();
});
