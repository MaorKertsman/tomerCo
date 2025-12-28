/**
 * PERSONALITY TEST - SCORING ENGINE
 *
 * This module handles all score computation including:
 * 1. Reverse scoring transformation
 * 2. Raw score aggregation with weights
 * 3. Score normalization to 0-100 scale
 * 4. Percentile estimation (simulated, not population-based)
 *
 * DESIGN DECISIONS:
 * - All scoring is deterministic and reproducible
 * - Missing answers are handled gracefully (see MISSING_ANSWER_STRATEGY)
 * - Weights allow questions to contribute to multiple axes
 * - Normalization enables meaningful cross-axis comparison
 */

/**
 * MISSING ANSWER STRATEGY
 * =======================
 * Options considered:
 * 1. Exclude from calculation (reduces reliability)
 * 2. Use scale midpoint (assumes neutrality)
 * 3. Use mean of answered items (maintains person's central tendency)
 * 4. Require all answers (strict but may lose data)
 *
 * We use option 2 (scale midpoint = 3) because:
 * - It's the mathematically neutral position
 * - It doesn't artificially inflate or deflate scores
 * - It's transparent and predictable
 */
const MISSING_ANSWER_DEFAULT = 3;

/**
 * Reverses a score on the Likert scale.
 * For a 1-5 scale: 1↔5, 2↔4, 3↔3
 *
 * Formula: reversed = (max + min) - original
 * For 1-5 scale: reversed = 6 - original
 *
 * @param {number} score - Original score (1-5)
 * @param {number} scaleMin - Minimum scale value (default 1)
 * @param {number} scaleMax - Maximum scale value (default 5)
 * @returns {number} Reversed score
 */
function reverseScore(score, scaleMin = 1, scaleMax = 5) {
    return (scaleMax + scaleMin) - score;
}

/**
 * Calculates raw scores for each personality axis.
 *
 * RAW SCORE CALCULATION:
 * For each axis, we sum: (adjusted_response × weight)
 * where adjusted_response accounts for reverse scoring.
 *
 * We also track the maximum possible score per axis
 * to enable proper normalization later.
 *
 * @param {Object} answers - Map of question ID to response value (1-5)
 * @param {Array} questions - Array of question objects
 * @returns {Object} Raw scores and metadata per axis
 */
function calculateRawScores(answers, questions) {
    // Initialize accumulators for each axis
    const axisData = {};

    // First pass: determine which axes exist and initialize them
    questions.forEach(q => {
        Object.keys(q.weights).forEach(axis => {
            if (!axisData[axis]) {
                axisData[axis] = {
                    rawScore: 0,
                    maxPossible: 0,      // Sum of (max_response × |weight|) for all questions
                    minPossible: 0,      // Sum of (min_response × |weight|) for all questions
                    questionCount: 0,
                    answeredCount: 0
                };
            }
        });
    });

    // Second pass: calculate scores
    questions.forEach(q => {
        // Get the response, using default if missing
        let response = answers[q.id];
        const wasAnswered = response !== undefined && response !== null;

        if (!wasAnswered) {
            response = MISSING_ANSWER_DEFAULT;
        }

        // Apply reverse scoring if needed
        const adjustedResponse = q.reverse ? reverseScore(response) : response;

        // The theoretical max/min for this response (after reverse scoring)
        // For reverse items, max response of 5 becomes 1, so:
        // - If not reversed: max contribution = 5, min contribution = 1
        // - If reversed: max contribution = 5 (from answering 1), min contribution = 1 (from answering 5)
        // After reverse scoring is applied, the range is always 1-5
        const maxResponse = 5;
        const minResponse = 1;

        // Apply weights to each axis this question affects
        Object.entries(q.weights).forEach(([axis, weight]) => {
            if (!axisData[axis]) return;

            // Contribution is response × weight
            // Note: negative weights are possible (inverse correlations)
            axisData[axis].rawScore += adjustedResponse * weight;

            // For max/min possible, we need to consider weight sign
            // If weight is positive: max comes from high response, min from low
            // If weight is negative: max comes from low response, min from high
            if (weight > 0) {
                axisData[axis].maxPossible += maxResponse * weight;
                axisData[axis].minPossible += minResponse * weight;
            } else {
                axisData[axis].maxPossible += minResponse * weight;
                axisData[axis].minPossible += maxResponse * weight;
            }

            axisData[axis].questionCount++;
            if (wasAnswered) {
                axisData[axis].answeredCount++;
            }
        });
    });

    return axisData;
}

/**
 * Normalizes raw scores to a 0-100 scale.
 *
 * NORMALIZATION RATIONALE:
 * ========================
 * Raw scores are not directly comparable across axes because:
 * 1. Different axes may have different numbers of contributing questions
 * 2. Weights vary (some questions contribute partially to multiple axes)
 * 3. The theoretical range differs per axis
 *
 * Normalization formula:
 * normalized = ((raw - min) / (max - min)) × 100
 *
 * This linear transformation preserves the relative position of scores
 * while mapping them to an intuitive 0-100 percentage scale.
 *
 * @param {Object} axisData - Raw scores and metadata from calculateRawScores
 * @returns {Object} Normalized scores per axis
 */
function normalizeScores(axisData) {
    const normalized = {};

    Object.entries(axisData).forEach(([axis, data]) => {
        const range = data.maxPossible - data.minPossible;

        // Guard against division by zero (shouldn't happen with valid data)
        if (range === 0) {
            normalized[axis] = 50; // Default to midpoint if no variation possible
            return;
        }

        // Linear normalization to 0-100 scale
        const normalizedScore = ((data.rawScore - data.minPossible) / range) * 100;

        // Clamp to valid range (floating point errors could push slightly outside)
        normalized[axis] = Math.max(0, Math.min(100, normalizedScore));
    });

    return normalized;
}

/**
 * Estimates percentile based on a simulated normal distribution.
 *
 * IMPORTANT DISCLAIMER:
 * =====================
 * These are NOT real population percentiles. Real percentiles would require:
 * 1. A large normative sample (thousands of respondents)
 * 2. Demographic stratification (age, culture, etc.)
 * 3. Periodic re-norming as populations change
 *
 * This function provides an APPROXIMATE percentile based on the assumption
 * that trait scores follow a normal distribution centered at 50 (mean)
 * with standard deviation of approximately 15-20.
 *
 * This is useful for giving users a rough sense of where they fall,
 * but should not be used for clinical or selection purposes.
 *
 * @param {number} score - Normalized score (0-100)
 * @param {number} mean - Assumed population mean (default 50)
 * @param {number} stdDev - Assumed standard deviation (default 18)
 * @returns {number} Estimated percentile (0-100)
 */
function estimatePercentile(score, mean = 50, stdDev = 18) {
    // Z-score: how many standard deviations from mean
    const zScore = (score - mean) / stdDev;

    // Cumulative distribution function approximation (Abramowitz and Stegun)
    // This converts z-score to percentile
    const percentile = cumulativeNormalDistribution(zScore) * 100;

    return Math.max(1, Math.min(99, Math.round(percentile)));
}

/**
 * Approximates the cumulative distribution function of the standard normal distribution.
 * Uses the Abramowitz and Stegun approximation (accurate to ~10^-5).
 *
 * @param {number} z - Z-score
 * @returns {number} Probability (0-1)
 */
function cumulativeNormalDistribution(z) {
    // Constants for approximation
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    // Handle negative z-scores using symmetry
    const sign = z < 0 ? -1 : 1;
    z = Math.abs(z);

    // Approximation formula
    const t = 1.0 / (1.0 + p * z);
    const t2 = t * t;
    const t3 = t2 * t;
    const t4 = t3 * t;
    const t5 = t4 * t;

    const y = 1.0 - (a1 * t + a2 * t2 + a3 * t3 + a4 * t4 + a5 * t5) * Math.exp(-z * z / 2);

    return 0.5 * (1.0 + sign * y);
}

/**
 * Main scoring function that orchestrates the entire scoring pipeline.
 *
 * @param {Object} answers - Map of question ID to response value (1-5)
 * @param {Array} questions - Array of question objects
 * @returns {Object} Complete scoring results
 */
function computeScores(answers, questions) {
    // Step 1: Calculate raw scores
    const rawData = calculateRawScores(answers, questions);

    // Step 2: Normalize scores
    const normalizedScores = normalizeScores(rawData);

    // Step 3: Build complete results object
    const results = {};

    Object.keys(rawData).forEach(axis => {
        const normalized = normalizedScores[axis];
        const percentile = estimatePercentile(normalized);

        results[axis] = {
            raw: Math.round(rawData[axis].rawScore * 100) / 100,  // Round to 2 decimal places
            normalized: Math.round(normalized * 100) / 100,
            percentile: percentile,
            questionsTotal: rawData[axis].questionCount,
            questionsAnswered: rawData[axis].answeredCount,
            completeness: rawData[axis].answeredCount / rawData[axis].questionCount
        };
    });

    return results;
}

/**
 * Validates that all required questions have been answered.
 *
 * @param {Object} answers - Map of question ID to response value
 * @param {Array} questions - Array of question objects
 * @returns {Object} Validation result with unanswered question IDs
 */
function validateAnswers(answers, questions) {
    const unanswered = [];

    questions.forEach(q => {
        if (answers[q.id] === undefined || answers[q.id] === null) {
            unanswered.push(q.id);
        }
    });

    return {
        isComplete: unanswered.length === 0,
        unansweredCount: unanswered.length,
        unansweredIds: unanswered,
        completionPercentage: ((questions.length - unanswered.length) / questions.length) * 100
    };
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        computeScores,
        validateAnswers,
        calculateRawScores,
        normalizeScores,
        estimatePercentile,
        reverseScore
    };
}
