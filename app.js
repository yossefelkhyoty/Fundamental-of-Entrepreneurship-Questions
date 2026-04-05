let currentIndex = 0;
let userAnswers = {}; // To store user's selected answers { questionIndex: selectedOptionId }

// DOM Elements
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const currentQNum = document.getElementById('current-q-num');
const totalQNum = document.getElementById('total-q-num');
const progressBar = document.getElementById('progress-bar');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const jumpInput = document.getElementById('jump-input');
const jumpBtn = document.getElementById('jump-btn');

function initQuiz() {
    if (typeof questionsData === 'undefined' || questionsData.length === 0) {
        questionText.innerHTML = "Error: Failed to load questions.";
        return;
    }
    
    totalQNum.textContent = questionsData.length;
    jumpInput.max = questionsData.length;
    
    loadQuestion(currentIndex);
}

function loadQuestion(index) {
    const q = questionsData[index];
    
    // Update Progress
    currentQNum.textContent = index + 1;
    const progressPercent = ((index + 1) / questionsData.length) * 100;
    progressBar.style.width = `${progressPercent}%`;
    
    // Set Question Text
    questionText.textContent = `${index + 1}. ${q.question}`;
    
    // Render Options
    optionsContainer.innerHTML = '';
    const hasAnswered = userAnswers[index] !== undefined;
    
    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        
        // Structure: div for letter, div for text
        btn.innerHTML = `
            <div class="option-letter">${opt.id}</div>
            <div class="option-text">${opt.text}</div>
        `;
        
        // If already answered, disable and show correct/wrong
        if (hasAnswered) {
            btn.disabled = true;
            if (opt.id === q.correct) {
                btn.classList.add('correct');
            } else if (opt.id === userAnswers[index]) {
                btn.classList.add('wrong');
            }
        } else {
            // Click handler
            btn.onclick = () => selectOption(opt.id, q.correct);
        }
        
        optionsContainer.appendChild(btn);
    });
    
    // Update nav buttons
    prevBtn.disabled = index === 0;
    if (index === questionsData.length - 1) {
        nextBtn.innerHTML = `Finish <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    } else {
        nextBtn.innerHTML = `Next <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
    }
}

function selectOption(selectedId, correctId) {
    userAnswers[currentIndex] = selectedId;
    
    // Re-render current question to show correct/wrong UI
    loadQuestion(currentIndex);
}

// Navigation Events
prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        loadQuestion(currentIndex);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentIndex < questionsData.length - 1) {
        currentIndex++;
        loadQuestion(currentIndex);
    } else {
        alert("You have reached the end of the quiz!");
    }
});

// Jump to Question Event
jumpBtn.addEventListener('click', () => {
    const jumpTo = parseInt(jumpInput.value);
    if (!isNaN(jumpTo) && jumpTo >= 1 && jumpTo <= questionsData.length) {
        currentIndex = jumpTo - 1;
        loadQuestion(currentIndex);
        jumpInput.value = ''; // clear input
    } else {
        alert(`Please enter a valid number between 1 and ${questionsData.length}`);
    }
});

jumpInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        jumpBtn.click();
    }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initQuiz);
