/**
 * PERSONALITY TEST - MAIN APPLICATION CONTROLLER
 *
 * This module orchestrates the entire test flow:
 * 1. Introduction screen
 * 2. Question presentation (paginated)
 * 3. Answer collection
 * 4. Score computation
 * 5. Results display
 *
 * ARCHITECTURE DECISION:
 * ======================
 * We use a state-machine pattern for clear flow control.
 * States: INTRO -> QUESTIONS -> PROCESSING -> RESULTS
 *
 * All state is held in the `testState` object, making the
 * application easy to debug and potentially serialize.
 */

// Application state
const testState = {
    currentScreen: 'intro',     // intro | questions | processing | results
    currentQuestionIndex: 0,
    answers: {},                // { questionId: responseValue }
    results: null,              // Populated after scoring
    startTime: null,
    endTime: null
};

// Configuration
const CONFIG = {
    questionsPerPage: 5,        // Number of questions shown at once
    animationDuration: 300,     // Transition animation duration in ms
    autoAdvance: false          // Auto-advance after answering (disabled for review)
};

/**
 * Initialize the application when DOM is ready.
 */
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

/**
 * Main initialization function.
 * Sets up event listeners and shows the intro screen.
 */
function initializeApp() {
    // Ensure required data is available
    if (typeof QUESTIONS === 'undefined' || typeof PERSONALITY_AXES === 'undefined') {
        showError('Required data files not loaded. Please check that questions.js is included.');
        return;
    }

    // Set up navigation buttons
    document.getElementById('start-btn')?.addEventListener('click', startTest);
    document.getElementById('prev-btn')?.addEventListener('click', previousPage);
    document.getElementById('next-btn')?.addEventListener('click', nextPage);
    document.getElementById('submit-btn')?.addEventListener('click', submitTest);
    document.getElementById('restart-btn')?.addEventListener('click', restartTest);
    document.getElementById('toggle-data-view')?.addEventListener('click', toggleDataView);

    // Show intro screen
    showScreen('intro');

    console.log('Personality Test initialized. Questions loaded:', QUESTIONS.length);
}

/**
 * Shows a specific screen and hides others.
 *
 * @param {string} screenId - The screen to show (intro, questions, processing, results)
 */
function showScreen(screenId) {
    const screens = ['intro-screen', 'questions-screen', 'processing-screen', 'results-screen'];

    screens.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            if (id === `${screenId}-screen`) {
                element.classList.remove('hidden');
                element.classList.add('active');
            } else {
                element.classList.add('hidden');
                element.classList.remove('active');
            }
        }
    });

    testState.currentScreen = screenId;
}

/**
 * Starts the test from the intro screen.
 */
function startTest() {
    testState.startTime = new Date();
    testState.currentQuestionIndex = 0;
    testState.answers = {};

    // Render first page of questions
    renderQuestionsPage();
    showScreen('questions');
    updateProgress();
}

/**
 * Renders the current page of questions.
 *
 * We paginate questions to:
 * 1. Reduce cognitive load on the user
 * 2. Provide clear progress indication
 * 3. Allow focused attention on fewer items at once
 */
function renderQuestionsPage() {
    const container = document.getElementById('questions-container');
    if (!container) return;

    const startIdx = testState.currentQuestionIndex;
    const endIdx = Math.min(startIdx + CONFIG.questionsPerPage, QUESTIONS.length);
    const pageQuestions = QUESTIONS.slice(startIdx, endIdx);

    container.innerHTML = pageQuestions.map((q, offset) => {
        const questionNum = startIdx + offset + 1;
        const existingAnswer = testState.answers[q.id];

        return `
            <div class="question-card" data-question-id="${q.id}">
                <div class="question-header">
                    <span class="question-number">Question ${questionNum} of ${QUESTIONS.length}</span>
                </div>
                <p class="question-text">${escapeHtml(q.text)}</p>
                <div class="likert-scale" role="radiogroup" aria-label="Response options">
                    ${renderLikertScale(q.id, existingAnswer)}
                </div>
            </div>
        `;
    }).join('');

    // Add event listeners to radio buttons
    container.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', handleAnswerChange);
    });

    // Update navigation buttons
    updateNavigationButtons();
}

/**
 * Renders the Likert scale options for a question.
 *
 * @param {string} questionId - The question ID
 * @param {number|undefined} selectedValue - Currently selected value
 * @returns {string} HTML string for the scale
 */
function renderLikertScale(questionId, selectedValue) {
    return Object.entries(SCALE_LABELS).map(([value, label]) => {
        const isChecked = selectedValue === parseInt(value) ? 'checked' : '';
        return `
            <label class="likert-option">
                <input type="radio"
                       name="q_${questionId}"
                       value="${value}"
                       ${isChecked}
                       aria-label="${label}">
                <span class="likert-value">${value}</span>
                <span class="likert-label">${label}</span>
            </label>
        `;
    }).join('');
}

/**
 * Handles when a user selects an answer.
 *
 * @param {Event} event - The change event
 */
function handleAnswerChange(event) {
    const input = event.target;
    const questionId = input.name.replace('q_', '');
    const value = parseInt(input.value);

    testState.answers[questionId] = value;

    // Update progress
    updateProgress();

    // Mark question card as answered (for visual feedback)
    const card = input.closest('.question-card');
    if (card) {
        card.classList.add('answered');
    }
}

/**
 * Updates the progress bar and counter.
 */
function updateProgress() {
    const answered = Object.keys(testState.answers).length;
    const total = QUESTIONS.length;
    const percentage = (answered / total) * 100;

    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }

    if (progressText) {
        progressText.textContent = `${answered} of ${total} questions answered`;
    }
}

/**
 * Updates navigation button states.
 */
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');

    const isFirstPage = testState.currentQuestionIndex === 0;
    const isLastPage = testState.currentQuestionIndex + CONFIG.questionsPerPage >= QUESTIONS.length;

    if (prevBtn) {
        prevBtn.disabled = isFirstPage;
        prevBtn.style.visibility = isFirstPage ? 'hidden' : 'visible';
    }

    if (nextBtn) {
        nextBtn.style.display = isLastPage ? 'none' : 'inline-flex';
    }

    if (submitBtn) {
        submitBtn.style.display = isLastPage ? 'inline-flex' : 'none';
    }
}

/**
 * Navigates to the previous page of questions.
 */
function previousPage() {
    if (testState.currentQuestionIndex > 0) {
        testState.currentQuestionIndex -= CONFIG.questionsPerPage;
        renderQuestionsPage();
        scrollToTop();
    }
}

/**
 * Navigates to the next page of questions.
 */
function nextPage() {
    // Check if current page questions are answered
    if (!validateCurrentPage()) {
        showValidationMessage('Please answer all questions on this page before continuing.');
        return;
    }

    if (testState.currentQuestionIndex + CONFIG.questionsPerPage < QUESTIONS.length) {
        testState.currentQuestionIndex += CONFIG.questionsPerPage;
        renderQuestionsPage();
        scrollToTop();
    }
}

/**
 * Validates that all questions on the current page are answered.
 *
 * @returns {boolean} True if all current page questions are answered
 */
function validateCurrentPage() {
    const startIdx = testState.currentQuestionIndex;
    const endIdx = Math.min(startIdx + CONFIG.questionsPerPage, QUESTIONS.length);
    const pageQuestions = QUESTIONS.slice(startIdx, endIdx);

    return pageQuestions.every(q => testState.answers[q.id] !== undefined);
}

/**
 * Shows a validation message to the user.
 *
 * @param {string} message - The message to display
 */
function showValidationMessage(message) {
    const existing = document.querySelector('.validation-message');
    if (existing) existing.remove();

    const msgElement = document.createElement('div');
    msgElement.className = 'validation-message';
    msgElement.textContent = message;

    const container = document.getElementById('questions-container');
    container?.insertAdjacentElement('beforebegin', msgElement);

    // Remove after 3 seconds
    setTimeout(() => msgElement.remove(), 3000);
}

/**
 * Submits the test for scoring.
 */
function submitTest() {
    // Final validation
    const validation = validateAnswers(testState.answers, QUESTIONS);

    if (!validation.isComplete) {
        const unansweredNums = validation.unansweredIds.map(id => {
            const idx = QUESTIONS.findIndex(q => q.id === id);
            return idx + 1;
        });
        showValidationMessage(`Please answer all questions. Missing: ${unansweredNums.join(', ')}`);
        return;
    }

    // Show processing screen
    showScreen('processing');

    // Simulate brief processing delay for UX (actual computation is instant)
    // This helps users feel their answers are being carefully analyzed
    setTimeout(() => {
        processResults();
    }, 1500);
}

/**
 * Processes answers and generates results.
 */
function processResults() {
    testState.endTime = new Date();

    // Compute scores using the scoring engine
    const scores = computeScores(testState.answers, QUESTIONS);

    // Generate full report with interpretations
    const report = generateFullReport(scores, PERSONALITY_AXES);

    // Store results
    testState.results = report;

    // Render and show results
    renderResults(report);
    showScreen('results');
}

/**
 * Renders the results screen.
 *
 * @param {Object} report - The full results report
 */
function renderResults(report) {
    renderSummary(report);
    renderTraitCards(report.traits);
    renderDataView(report.rawData);
    renderDisclaimer(report.disclaimer);
}

/**
 * Renders the overall summary section.
 */
function renderSummary(report) {
    const container = document.getElementById('results-summary');
    if (!container) return;

    const duration = testState.endTime - testState.startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);

    container.innerHTML = `
        <h2>Your Personality Profile</h2>
        <p class="summary-text">${escapeHtml(report.summary)}</p>
        <p class="completion-info">Completed in ${minutes}m ${seconds}s</p>
    `;
}

/**
 * Renders individual trait cards with interpretations.
 */
function renderTraitCards(traits) {
    const container = document.getElementById('trait-cards');
    if (!container) return;

    const traitOrder = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];

    container.innerHTML = traitOrder.map(axis => {
        const trait = traits[axis];
        if (!trait) return '';

        return `
            <div class="trait-card">
                <div class="trait-header">
                    <h3 class="trait-name">${escapeHtml(trait.name)}</h3>
                    <div class="trait-score">
                        <span class="score-value">${trait.score}</span>
                        <span class="score-label">/ 100</span>
                    </div>
                </div>

                <div class="score-bar-container">
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${trait.score}%"></div>
                        <div class="score-marker" style="left: ${trait.score}%"></div>
                    </div>
                    <div class="score-labels">
                        <span>Low</span>
                        <span>${trait.categoryLabel}</span>
                        <span>High</span>
                    </div>
                </div>

                <p class="trait-description">${escapeHtml(trait.description)}</p>
                <p class="trait-summary">${escapeHtml(trait.summary)}</p>

                <div class="trait-details">
                    <div class="strengths">
                        <h4>Potential Strengths</h4>
                        <ul>
                            ${trait.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="challenges">
                        <h4>Potential Challenges</h4>
                        <ul>
                            ${trait.challenges.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Renders the raw data view (table and JSON).
 */
function renderDataView(rawData) {
    const tableContainer = document.getElementById('data-table');
    const jsonContainer = document.getElementById('data-json');

    if (tableContainer) {
        const rows = Object.entries(rawData).map(([axis, data]) => {
            const axisInfo = PERSONALITY_AXES[axis];
            return `
                <tr>
                    <td>${axisInfo?.shortName || axis}</td>
                    <td>${data.raw}</td>
                    <td>${data.normalized.toFixed(1)}</td>
                    <td>${data.percentile}th</td>
                    <td>${(data.completeness * 100).toFixed(0)}%</td>
                </tr>
            `;
        }).join('');

        tableContainer.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Trait</th>
                        <th>Raw Score</th>
                        <th>Normalized</th>
                        <th>Est. Percentile</th>
                        <th>Completeness</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        `;
    }

    if (jsonContainer) {
        // Create clean JSON output for display
        const jsonOutput = {};
        Object.entries(rawData).forEach(([axis, data]) => {
            const axisInfo = PERSONALITY_AXES[axis];
            jsonOutput[axisInfo?.shortName || axis] = {
                raw: data.raw,
                normalized: parseFloat(data.normalized.toFixed(2)),
                percentile: data.percentile
            };
        });

        jsonContainer.innerHTML = `<pre>${JSON.stringify(jsonOutput, null, 2)}</pre>`;
    }
}

/**
 * Renders the disclaimer section.
 */
function renderDisclaimer(disclaimer) {
    const container = document.getElementById('disclaimer');
    if (!container) return;

    container.innerHTML = `
        <h4>Important Notice</h4>
        <p>${escapeHtml(disclaimer)}</p>
    `;
}

/**
 * Toggles between summary and data view.
 */
function toggleDataView() {
    const summaryView = document.getElementById('summary-view');
    const dataView = document.getElementById('data-view');
    const toggleBtn = document.getElementById('toggle-data-view');

    if (!summaryView || !dataView || !toggleBtn) return;

    const showingData = dataView.classList.contains('hidden');

    if (showingData) {
        summaryView.classList.add('hidden');
        dataView.classList.remove('hidden');
        toggleBtn.textContent = 'Show Summary View';
    } else {
        summaryView.classList.remove('hidden');
        dataView.classList.add('hidden');
        toggleBtn.textContent = 'Show Data View';
    }
}

/**
 * Restarts the test from the beginning.
 */
function restartTest() {
    // Reset state
    testState.currentQuestionIndex = 0;
    testState.answers = {};
    testState.results = null;
    testState.startTime = null;
    testState.endTime = null;

    // Reset UI elements
    const dataView = document.getElementById('data-view');
    const summaryView = document.getElementById('summary-view');
    const toggleBtn = document.getElementById('toggle-data-view');

    if (dataView) dataView.classList.add('hidden');
    if (summaryView) summaryView.classList.remove('hidden');
    if (toggleBtn) toggleBtn.textContent = 'Show Data View';

    // Show intro
    showScreen('intro');
}

/**
 * Scrolls to the top of the page smoothly.
 */
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Escapes HTML special characters to prevent XSS.
 *
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Shows an error message.
 *
 * @param {string} message - Error message to display
 */
function showError(message) {
    document.body.innerHTML = `
        <div class="error-container">
            <h1>Error</h1>
            <p>${escapeHtml(message)}</p>
        </div>
    `;
}
