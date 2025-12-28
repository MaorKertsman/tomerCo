/**
 * PERSONALITY TEST - RESULTS INTERPRETER
 *
 * This module generates human-readable interpretations of personality scores.
 *
 * DESIGN PRINCIPLES:
 * ==================
 * 1. NON-DIAGNOSTIC: We describe tendencies, not disorders or pathology
 * 2. NEUTRAL FRAMING: Both high and low scores have strengths and challenges
 * 3. DESCRIPTIVE, NOT PRESCRIPTIVE: We describe patterns, not what people "should" be
 * 4. PROBABILISTIC LANGUAGE: "tends to", "may", "often" rather than absolutes
 * 5. GROWTH MINDSET: Traits are tendencies, not fixed boxes
 */

/**
 * Score thresholds for categorization.
 * Using 5 levels provides nuanced interpretation without over-precision.
 *
 * The boundaries are intentionally asymmetric to avoid over-pathologizing
 * either extreme and to better reflect natural trait distributions.
 */
const SCORE_THRESHOLDS = {
    veryLow: 25,    // 0-25
    low: 40,        // 26-40
    moderate: 60,   // 41-60
    high: 75,       // 61-75
    veryHigh: 100   // 76-100
};

/**
 * Gets the category label for a given normalized score.
 *
 * @param {number} score - Normalized score (0-100)
 * @returns {string} Category label
 */
function getScoreCategory(score) {
    if (score <= SCORE_THRESHOLDS.veryLow) return 'veryLow';
    if (score <= SCORE_THRESHOLDS.low) return 'low';
    if (score <= SCORE_THRESHOLDS.moderate) return 'moderate';
    if (score <= SCORE_THRESHOLDS.high) return 'high';
    return 'veryHigh';
}

/**
 * INTERPRETATION TEMPLATES
 * ========================
 * Each trait has interpretations for different score ranges.
 * Structure: { veryLow, low, moderate, high, veryHigh }
 *
 * Each interpretation includes:
 * - summary: One-sentence overview
 * - strengths: Positive aspects of this tendency
 * - challenges: Potential difficulties (not weaknesses)
 * - tips: Constructive suggestions (optional growth areas)
 */
const INTERPRETATIONS = {
    openness: {
        veryLow: {
            summary: 'You show a strong preference for the familiar and practical over the abstract and novel.',
            strengths: [
                'Valued for reliability and consistent approaches',
                'Effective at implementing established procedures',
                'Comfortable with routine, providing stability',
                'Pragmatic decision-making grounded in experience'
            ],
            challenges: [
                'May find it difficult when situations require unconventional solutions',
                'Could benefit from occasionally exploring new perspectives',
                'Might undervalue creative or theoretical contributions from others'
            ]
        },
        low: {
            summary: 'You tend to prefer concrete, practical thinking and established approaches.',
            strengths: [
                'Strong focus on practical outcomes',
                'Effective at maintaining proven systems',
                'Grounded perspective that values what works'
            ],
            challenges: [
                'May occasionally dismiss ideas that seem impractical initially',
                'Could benefit from engaging with unfamiliar perspectives'
            ]
        },
        moderate: {
            summary: 'You balance practical thinking with occasional interest in new ideas and experiences.',
            strengths: [
                'Flexible approach to problem-solving',
                'Can appreciate both innovative and traditional methods',
                'Adaptable to different situations and contexts'
            ],
            challenges: [
                'May sometimes struggle to commit fully to either creative exploration or practical execution'
            ]
        },
        high: {
            summary: 'You demonstrate notable curiosity and interest in ideas, creativity, and new experiences.',
            strengths: [
                'Natural curiosity drives continuous learning',
                'Comfortable with ambiguity and complexity',
                'Ability to generate creative solutions',
                'Appreciation for diverse perspectives and cultures'
            ],
            challenges: [
                'May sometimes pursue novelty at the expense of completing current projects',
                'Could occasionally overlook practical constraints'
            ]
        },
        veryHigh: {
            summary: 'You show exceptional openness to experience, with strong intellectual curiosity and creative interests.',
            strengths: [
                'Exceptional creative and imaginative capacity',
                'Deep appreciation for art, ideas, and aesthetics',
                'Highly adaptable to new situations',
                'Comfort with abstract and theoretical thinking'
            ],
            challenges: [
                'May find highly structured or routine environments constraining',
                'Could benefit from balancing exploration with execution',
                'Might feel misunderstood in conventional settings'
            ]
        }
    },

    conscientiousness: {
        veryLow: {
            summary: 'You show a strong preference for flexibility and spontaneity over structure and planning.',
            strengths: [
                'Adaptable and comfortable with changing circumstances',
                'Able to respond quickly to unexpected situations',
                'Not overly stressed by disorder or ambiguity',
                'Natural ease and relaxed approach to life'
            ],
            challenges: [
                'May struggle with long-term projects requiring sustained effort',
                'Could benefit from developing organizational systems',
                'Might miss deadlines or forget commitments'
            ]
        },
        low: {
            summary: 'You tend to prefer flexibility over rigid structure and planning.',
            strengths: [
                'Comfortable adapting to changing priorities',
                'Not paralyzed by imperfect conditions',
                'Able to improvise when needed'
            ],
            challenges: [
                'May benefit from adding some structure to complex projects',
                'Could occasionally improve follow-through on commitments'
            ]
        },
        moderate: {
            summary: 'You balance structure and flexibility, organizing when needed while remaining adaptable.',
            strengths: [
                'Can be organized or spontaneous as situations require',
                'Neither rigidly structured nor completely unplanned',
                'Functional approach to goals and obligations'
            ],
            challenges: [
                'May sometimes struggle to decide when to be structured versus flexible'
            ]
        },
        high: {
            summary: 'You demonstrate notable organization, reliability, and goal-directed behavior.',
            strengths: [
                'Strong ability to plan and execute projects',
                'Reliable and dependable in commitments',
                'Effective self-discipline and focus',
                'Clear sense of goals and priorities'
            ],
            challenges: [
                'May sometimes struggle when plans need to change suddenly',
                'Could occasionally be perceived as inflexible'
            ]
        },
        veryHigh: {
            summary: 'You show exceptional organization, discipline, and systematic approach to goals.',
            strengths: [
                'Exceptional reliability and follow-through',
                'Strong capacity for long-term planning and execution',
                'High standards and attention to detail',
                'Effective self-regulation and discipline'
            ],
            challenges: [
                'May experience stress when things are disorganized or unpredictable',
                'Could benefit from accepting "good enough" in some situations',
                'Might be perceived as overly rigid or perfectionistic'
            ]
        }
    },

    extraversion: {
        veryLow: {
            summary: 'You show a strong preference for solitude, quiet reflection, and smaller social circles.',
            strengths: [
                'Deep capacity for independent thought and reflection',
                'Comfortable with solitude and self-directed work',
                'Able to focus deeply without need for external stimulation',
                'Form deep, meaningful relationships with select individuals'
            ],
            challenges: [
                'May find extended social situations draining',
                'Could benefit from occasionally stepping into visible roles',
                'Might be overlooked in group settings despite valuable contributions'
            ]
        },
        low: {
            summary: 'You tend to prefer quieter settings and smaller groups to large social gatherings.',
            strengths: [
                'Thoughtful and reflective approach',
                'Comfortable working independently',
                'Not dependent on external validation'
            ],
            challenges: [
                'May sometimes need to push past comfort zone for networking or visibility',
                'Could benefit from finding comfortable ways to share ideas with others'
            ]
        },
        moderate: {
            summary: 'You balance social engagement with need for personal time and reflection.',
            strengths: [
                'Adaptable to both social and solitary situations',
                'Can engage socially or work alone as needed',
                'Neither drained by socializing nor uncomfortable with it'
            ],
            challenges: [
                'May sometimes feel pulled between social obligations and solitude needs'
            ]
        },
        high: {
            summary: 'You demonstrate notable sociability and gain energy from interacting with others.',
            strengths: [
                'Natural ease in social situations',
                'Energized by collaboration and teamwork',
                'Effective at building and maintaining networks',
                'Comfortable taking initiative in group settings'
            ],
            challenges: [
                'May find extended solitary work challenging',
                'Could occasionally dominate conversations unintentionally'
            ]
        },
        veryHigh: {
            summary: 'You show exceptional sociability, drawing significant energy and satisfaction from social interaction.',
            strengths: [
                'Exceptional ability to energize and engage groups',
                'Natural leadership presence in social settings',
                'Extensive network building capabilities',
                'Comfort with high-stimulation environments'
            ],
            challenges: [
                'May struggle with extended periods of solitary work',
                'Could benefit from developing comfort with quiet reflection',
                'Might occasionally overwhelm more reserved individuals'
            ]
        }
    },

    agreeableness: {
        veryLow: {
            summary: 'You show a strong orientation toward directness, competition, and independent judgment.',
            strengths: [
                'Direct and straightforward communication',
                'Comfortable with competition and conflict',
                'Strong independent judgment, not swayed by social pressure',
                'Effective at making tough decisions others avoid'
            ],
            challenges: [
                'May be perceived as confrontational or insensitive',
                'Could benefit from considering others\' perspectives more',
                'Might struggle in roles requiring diplomacy or team harmony'
            ]
        },
        low: {
            summary: 'You tend toward directness and independent thinking over accommodation.',
            strengths: [
                'Clear and direct communication style',
                'Able to advocate for own position effectively',
                'Not overly influenced by desire to please'
            ],
            challenges: [
                'May sometimes benefit from more diplomatic approaches',
                'Could occasionally consider impact of directness on relationships'
            ]
        },
        moderate: {
            summary: 'You balance cooperation with assertiveness, adapting your approach to different situations.',
            strengths: [
                'Can be cooperative or assertive as situations require',
                'Neither pushover nor abrasive',
                'Able to maintain relationships while also advocating for self'
            ],
            challenges: [
                'May sometimes struggle to determine when to assert versus accommodate'
            ]
        },
        high: {
            summary: 'You demonstrate notable warmth, cooperation, and concern for others\' wellbeing.',
            strengths: [
                'Natural ability to build and maintain positive relationships',
                'Effective team player and collaborator',
                'Trusted by others due to genuine warmth',
                'Skilled at finding common ground'
            ],
            challenges: [
                'May sometimes struggle to advocate for own needs',
                'Could occasionally be taken advantage of due to trusting nature'
            ]
        },
        veryHigh: {
            summary: 'You show exceptional warmth, empathy, and prioritization of harmony and others\' needs.',
            strengths: [
                'Exceptional empathy and interpersonal warmth',
                'Strong ability to maintain harmonious relationships',
                'Deep concern for others\' wellbeing',
                'Natural peacemaker and mediator'
            ],
            challenges: [
                'May struggle to say no or set boundaries',
                'Could benefit from asserting own needs more',
                'Might avoid necessary conflicts at cost to self'
            ]
        }
    },

    emotionalStability: {
        veryLow: {
            summary: 'You show heightened emotional sensitivity and responsiveness to your environment.',
            strengths: [
                'Deep emotional awareness and sensitivity',
                'Strong ability to detect subtle environmental cues',
                'Capacity for rich emotional experiences',
                'Heightened awareness of potential problems'
            ],
            challenges: [
                'May experience significant stress during difficult periods',
                'Could benefit from developing additional coping strategies',
                'Might find it challenging to maintain composure under pressure'
            ]
        },
        low: {
            summary: 'You tend to experience emotions intensely and are attuned to environmental stressors.',
            strengths: [
                'Emotional depth and sensitivity',
                'Alertness to potential problems',
                'Capacity for strong empathic connection'
            ],
            challenges: [
                'May benefit from stress management techniques',
                'Could work on maintaining perspective during challenges'
            ]
        },
        moderate: {
            summary: 'You experience a typical range of emotions with reasonable stress resilience.',
            strengths: [
                'Balanced emotional responsiveness',
                'Neither suppressed nor overwhelmed by emotions',
                'Reasonable stress tolerance'
            ],
            challenges: [
                'May occasionally be caught off guard by unexpectedly strong reactions'
            ]
        },
        high: {
            summary: 'You demonstrate notable emotional stability and resilience under stress.',
            strengths: [
                'Consistent emotional state provides reliability',
                'Effective at maintaining composure under pressure',
                'Good stress tolerance and recovery',
                'Not easily rattled by setbacks'
            ],
            challenges: [
                'May sometimes appear less emotionally responsive to others',
                'Could occasionally underestimate emotional impact of events on others'
            ]
        },
        veryHigh: {
            summary: 'You show exceptional emotional stability and composure across varied situations.',
            strengths: [
                'Exceptional calm under pressure',
                'Strong resilience and recovery from setbacks',
                'Consistent, reliable presence that others find stabilizing',
                'Effective functioning even in high-stress environments'
            ],
            challenges: [
                'May appear emotionally distant to highly expressive individuals',
                'Could benefit from acknowledging when emotional response is appropriate',
                'Might miss subtle emotional cues that signal important information'
            ]
        }
    }
};

/**
 * Generates a complete interpretation for a single trait.
 *
 * @param {string} axis - The axis identifier (e.g., 'openness')
 * @param {number} normalizedScore - The normalized score (0-100)
 * @param {Object} axisInfo - The axis metadata from PERSONALITY_AXES
 * @returns {Object} Complete interpretation object
 */
function generateTraitInterpretation(axis, normalizedScore, axisInfo) {
    const category = getScoreCategory(normalizedScore);
    const interpretation = INTERPRETATIONS[axis]?.[category];

    if (!interpretation) {
        return {
            axis: axis,
            name: axisInfo?.name || axis,
            score: normalizedScore,
            category: category,
            summary: 'Interpretation not available for this trait.',
            strengths: [],
            challenges: []
        };
    }

    return {
        axis: axis,
        name: axisInfo?.name || axis,
        shortName: axisInfo?.shortName || axis,
        description: axisInfo?.description || '',
        score: Math.round(normalizedScore),
        category: category,
        categoryLabel: formatCategoryLabel(category),
        summary: interpretation.summary,
        strengths: interpretation.strengths,
        challenges: interpretation.challenges,
        // Generate position description (e.g., "higher than average")
        positionDescription: getPositionDescription(normalizedScore)
    };
}

/**
 * Formats the category label for display.
 */
function formatCategoryLabel(category) {
    const labels = {
        veryLow: 'Very Low',
        low: 'Low',
        moderate: 'Moderate',
        high: 'High',
        veryHigh: 'Very High'
    };
    return labels[category] || category;
}

/**
 * Generates a human-readable position description.
 */
function getPositionDescription(score) {
    if (score <= 20) return 'notably lower than typical';
    if (score <= 35) return 'somewhat lower than typical';
    if (score <= 45) return 'slightly lower than typical';
    if (score <= 55) return 'in the typical range';
    if (score <= 65) return 'slightly higher than typical';
    if (score <= 80) return 'somewhat higher than typical';
    return 'notably higher than typical';
}

/**
 * Generates a complete results report for all traits.
 *
 * @param {Object} scores - Complete scoring results from computeScores()
 * @param {Object} axesDefinitions - The PERSONALITY_AXES object
 * @returns {Object} Complete results report
 */
function generateFullReport(scores, axesDefinitions) {
    const traitInterpretations = {};
    const traitOrder = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];

    traitOrder.forEach(axis => {
        if (scores[axis]) {
            traitInterpretations[axis] = generateTraitInterpretation(
                axis,
                scores[axis].normalized,
                axesDefinitions[axis]
            );
        }
    });

    // Generate overall summary paragraph
    const overallSummary = generateOverallSummary(traitInterpretations);

    return {
        generated: new Date().toISOString(),
        traits: traitInterpretations,
        summary: overallSummary,
        rawData: scores,
        disclaimer: getDisclaimer()
    };
}

/**
 * Generates an overall summary paragraph combining all traits.
 */
function generateOverallSummary(traits) {
    const summaryParts = [];

    // Find notable traits (very high or very low)
    const notableHigh = [];
    const notableLow = [];

    Object.values(traits).forEach(trait => {
        if (trait.category === 'veryHigh' || trait.category === 'high') {
            notableHigh.push(trait.shortName);
        } else if (trait.category === 'veryLow' || trait.category === 'low') {
            notableLow.push(trait.shortName);
        }
    });

    if (notableHigh.length > 0) {
        summaryParts.push(`Your responses indicate relatively higher levels of ${notableHigh.join(', ')}.`);
    }

    if (notableLow.length > 0) {
        summaryParts.push(`You show relatively lower levels of ${notableLow.join(', ')}.`);
    }

    if (notableHigh.length === 0 && notableLow.length === 0) {
        summaryParts.push('Your responses indicate a balanced profile without strongly pronounced tendencies in any single direction.');
    }

    summaryParts.push('Remember that all trait levels have both strengths and potential challenges—there are no "better" or "worse" profiles.');

    return summaryParts.join(' ');
}

/**
 * Returns the standard disclaimer for the results.
 */
function getDisclaimer() {
    return `This assessment provides a general overview of personality tendencies based on self-reported responses. ` +
           `It is not a clinical diagnostic tool and should not be used for medical, employment, or legal decisions. ` +
           `Personality is complex and context-dependent; these results reflect tendencies, not fixed characteristics. ` +
           `For deeper understanding, consider consulting with a qualified psychology professional.`;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateTraitInterpretation,
        generateFullReport,
        getScoreCategory,
        INTERPRETATIONS,
        SCORE_THRESHOLDS
    };
}
