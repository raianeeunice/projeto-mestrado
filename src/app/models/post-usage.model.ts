export type QualityAttribute =
    | 'clarity' | 'completeness' | 'verifiability'
    | 'non_ambiguity' | 'consistency' | 'feasibility' | 'other';

export type ComparisonAnswer = 'yes' | 'no' | 'partially';

export interface EaseOfUseSection {
    interfaceEasy:         number | null; // 1–5
    easyToUse:             number | null;
    clearlyOrganized:      number | null;
    feedbackEasyToRead:    number | null;
    completedWithoutIssue: number | null;
}

export interface PerceivedUsefulnessSection {
    foundNewProblems:       number | null;
    suggestionsUseful:      number | null;
    feedbackRelevant:       number | null;
    moreRigorousAnalysis:   number | null;
    increasedConfidence:    number | null;
}

export interface LearningSection {
    betterUnderstandQuality:  number | null;
    helpsWriteBetter:          number | null;
    willProduceBetter:         number | null;
    helpsJuniors:              number | null;
}

export interface PracticalApplicationSection {
    wouldUseAtWork:         number | null;
    wouldRecommend:         number | null;
    reducesQualityProblems: number | null;
    improvesCommunication:  number | null;
    reducesRework:          number | null;
}

export interface GeneralEvaluationSection {
    overallRating:         number | null;      // 1–5 estrelas
    mostUsefulFeature:     string;
    improvements:          string;
    disagreedFeedback:     string;
    mostImportantAttribute: QualityAttribute | null;
}

export interface BeforeAfterSection {
    confidenceBefore:       number | null;     // 1–5
    confidenceAfter:        number | null;     // 1–5
    reflectedOnNewAspects:  ComparisonAnswer | null;
    willUseWithoutTool:     number | null;     // 1–5 Likert
}

export interface PostUsageData {
    easeOfUse:           EaseOfUseSection;
    perceivedUsefulness: PerceivedUsefulnessSection;
    learning:            LearningSection;
    practicalApplication: PracticalApplicationSection;
    generalEvaluation:   GeneralEvaluationSection;
    beforeAfter:         BeforeAfterSection;
    completedAt:         string;
}
