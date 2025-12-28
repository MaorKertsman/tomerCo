/**
 * PERSONALITY TEST - QUESTIONS DATA
 *
 * Model: Big Five (OCEAN)
 * ========================
 * We use the Big Five model because:
 * 1. It's the most empirically validated personality framework
 * 2. Traits are continuous (not categorical), avoiding pigeonholing
 * 3. Each trait is independent, allowing nuanced profiles
 * 4. Extensive research backing from cross-cultural studies
 *
 * The five axes:
 * - Openness (O): Curiosity, creativity, preference for novelty
 * - Conscientiousness (C): Organization, dependability, self-discipline
 * - Extraversion (E): Sociability, assertiveness, positive emotionality
 * - Agreeableness (A): Cooperation, trust, empathy
 * - Emotional Stability (N-reversed): Calmness, resilience (inverse of Neuroticism)
 *
 * Note: We frame Neuroticism positively as "Emotional Stability" to maintain
 * neutral, non-pathologizing language throughout the assessment.
 */

const PERSONALITY_AXES = {
    openness: {
        id: 'openness',
        name: 'Openness to Experience',
        shortName: 'Openness',
        description: 'Reflects curiosity, creativity, and receptiveness to new ideas and experiences.',
        lowDescription: 'Preference for familiar routines, practical thinking, and conventional approaches.',
        highDescription: 'Strong curiosity, imaginative thinking, and appreciation for art, ideas, and novelty.',
        scoreRange: { min: 0, max: 100 }
    },
    conscientiousness: {
        id: 'conscientiousness',
        name: 'Conscientiousness',
        shortName: 'Conscientiousness',
        description: 'Reflects organization, dependability, and goal-directed behavior.',
        lowDescription: 'Flexible, spontaneous approach with comfort in ambiguity and changing plans.',
        highDescription: 'Strong organization, reliability, and methodical approach to tasks and goals.',
        scoreRange: { min: 0, max: 100 }
    },
    extraversion: {
        id: 'extraversion',
        name: 'Extraversion',
        shortName: 'Extraversion',
        description: 'Reflects sociability, assertiveness, and tendency to seek stimulation from others.',
        lowDescription: 'Preference for solitary activities, thoughtful reflection, and smaller social circles.',
        highDescription: 'Energized by social interaction, outgoing nature, and comfort in group settings.',
        scoreRange: { min: 0, max: 100 }
    },
    agreeableness: {
        id: 'agreeableness',
        name: 'Agreeableness',
        shortName: 'Agreeableness',
        description: 'Reflects cooperation, trust, and concern for social harmony.',
        lowDescription: 'Direct communication style, comfort with competition, and skeptical approach.',
        highDescription: 'Strong empathy, cooperative nature, and priority on maintaining positive relationships.',
        scoreRange: { min: 0, max: 100 }
    },
    emotionalStability: {
        id: 'emotionalStability',
        name: 'Emotional Stability',
        shortName: 'Stability',
        description: 'Reflects calmness, resilience, and ability to manage stress effectively.',
        lowDescription: 'Heightened emotional sensitivity and awareness, responsive to environmental changes.',
        highDescription: 'Consistent emotional state, resilience under pressure, and steady composure.',
        scoreRange: { min: 0, max: 100 }
    }
};

/**
 * QUESTION STRUCTURE EXPLANATION
 * ==============================
 * - id: Unique identifier for tracking and debugging
 * - text: The question shown to users (neutral, non-leading phrasing)
 * - scale: Likert scale values (1-5: Strongly Disagree to Strongly Agree)
 * - weights: How much this question contributes to each axis
 *   - Primary weight is 1.0 for the main trait
 *   - Secondary weights (0.2-0.3) capture trait correlations
 * - reverse: If true, scoring is inverted (5 becomes 1, 4 becomes 2, etc.)
 *   - Reverse items detect inconsistent responding and reduce acquiescence bias
 *
 * We include 5 questions per trait (25 total), with approximately
 * 2 reverse-scored items per trait to ensure balanced measurement.
 */

const QUESTIONS = [
    // ============================================
    // OPENNESS TO EXPERIENCE (5 questions)
    // ============================================
    {
        id: 'O1',
        text: 'I enjoy exploring abstract concepts and theoretical ideas.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            openness: 1.0
        },
        reverse: false
    },
    {
        id: 'O2',
        text: 'I prefer sticking to tried-and-true methods rather than experimenting with new approaches.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            openness: 1.0,
            conscientiousness: 0.2  // Some correlation with preference for structure
        },
        reverse: true  // Disagreement indicates higher openness
    },
    {
        id: 'O3',
        text: 'I find myself curious about many different topics and subjects.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            openness: 1.0
        },
        reverse: false
    },
    {
        id: 'O4',
        text: 'Art and creative expression hold little interest for me.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            openness: 1.0
        },
        reverse: true
    },
    {
        id: 'O5',
        text: 'I often imagine alternative possibilities and "what if" scenarios.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            openness: 1.0,
            extraversion: -0.1  // Slight negative correlation - imagination can be internal
        },
        reverse: false
    },

    // ============================================
    // CONSCIENTIOUSNESS (5 questions)
    // ============================================
    {
        id: 'C1',
        text: 'I keep my living and working spaces organized and tidy.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            conscientiousness: 1.0
        },
        reverse: false
    },
    {
        id: 'C2',
        text: 'I often leave tasks unfinished when something more interesting comes along.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            conscientiousness: 1.0,
            openness: 0.2  // Interest in novelty can pull attention
        },
        reverse: true
    },
    {
        id: 'C3',
        text: 'I set clear goals and work systematically toward achieving them.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            conscientiousness: 1.0
        },
        reverse: false
    },
    {
        id: 'C4',
        text: 'I tend to act on impulse without thinking through consequences.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            conscientiousness: 1.0,
            emotionalStability: 0.25  // Impulsivity relates to emotional regulation
        },
        reverse: true
    },
    {
        id: 'C5',
        text: 'When I make a commitment, I follow through on it.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            conscientiousness: 1.0,
            agreeableness: 0.2  // Reliability relates to social trust
        },
        reverse: false
    },

    // ============================================
    // EXTRAVERSION (5 questions)
    // ============================================
    {
        id: 'E1',
        text: 'I feel energized after spending time with groups of people.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            extraversion: 1.0
        },
        reverse: false
    },
    {
        id: 'E2',
        text: 'I prefer quiet evenings at home over social gatherings.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            extraversion: 1.0
        },
        reverse: true
    },
    {
        id: 'E3',
        text: 'I am usually the one to initiate conversations with new people.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            extraversion: 1.0,
            agreeableness: 0.15  // Social initiative can relate to warmth
        },
        reverse: false
    },
    {
        id: 'E4',
        text: 'In meetings or group discussions, I tend to listen more than speak.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            extraversion: 1.0,
            agreeableness: 0.2  // Listening relates to consideration of others
        },
        reverse: true
    },
    {
        id: 'E5',
        text: 'I seek out exciting experiences and activities.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            extraversion: 1.0,
            openness: 0.3  // Novelty-seeking overlaps with openness
        },
        reverse: false
    },

    // ============================================
    // AGREEABLENESS (5 questions)
    // ============================================
    {
        id: 'A1',
        text: 'I go out of my way to help others, even when it is inconvenient.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            agreeableness: 1.0
        },
        reverse: false
    },
    {
        id: 'A2',
        text: 'I tend to be skeptical of other people\'s intentions.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            agreeableness: 1.0,
            emotionalStability: 0.2  // Skepticism can relate to anxiety
        },
        reverse: true
    },
    {
        id: 'A3',
        text: 'I find it easy to forgive others when they make mistakes.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            agreeableness: 1.0,
            emotionalStability: 0.2  // Forgiveness relates to emotional regulation
        },
        reverse: false
    },
    {
        id: 'A4',
        text: 'When I disagree with someone, I prioritize being right over keeping peace.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            agreeableness: 1.0
        },
        reverse: true
    },
    {
        id: 'A5',
        text: 'I consider how my decisions affect others before acting.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            agreeableness: 1.0,
            conscientiousness: 0.2  // Consideration involves planning
        },
        reverse: false
    },

    // ============================================
    // EMOTIONAL STABILITY (5 questions)
    // Note: Framed positively (high = stable, not high = neurotic)
    // ============================================
    {
        id: 'N1',
        text: 'I remain calm and composed in stressful situations.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            emotionalStability: 1.0
        },
        reverse: false
    },
    {
        id: 'N2',
        text: 'I frequently worry about things that might go wrong.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            emotionalStability: 1.0,
            conscientiousness: 0.15  // Some worry relates to planning ahead
        },
        reverse: true
    },
    {
        id: 'N3',
        text: 'I bounce back quickly from setbacks and disappointments.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            emotionalStability: 1.0
        },
        reverse: false
    },
    {
        id: 'N4',
        text: 'My mood can change significantly throughout the day.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            emotionalStability: 1.0
        },
        reverse: true
    },
    {
        id: 'N5',
        text: 'I feel confident in my ability to handle whatever challenges arise.',
        scale: [1, 2, 3, 4, 5],
        weights: {
            emotionalStability: 1.0,
            extraversion: 0.2  // Confidence relates to assertiveness
        },
        reverse: false
    }
];

/**
 * LIKERT SCALE LABELS
 * Standard 5-point scale with neutral midpoint.
 * Using agreement-based labels rather than frequency
 * for consistency across all question types.
 */
const SCALE_LABELS = {
    1: 'Strongly Disagree',
    2: 'Disagree',
    3: 'Neutral',
    4: 'Agree',
    5: 'Strongly Agree'
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PERSONALITY_AXES, QUESTIONS, SCALE_LABELS };
}
