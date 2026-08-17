// ── Enums / union types ───────────────────────────────────────────────────────

export type Role =
    | 'developer' | 'product_owner' | 'product_manager'
    | 'qa' | 'scrum_master' | 'tech_lead' | 'analyst' | 'other';

export type Experience = 'lt1' | '1_3' | '4_6' | '7_10' | 'gt10';
export type Frequency  = 'never' | 'rarely' | 'sometimes' | 'frequently' | 'always';
export type Methodology = 'user_stories' | 'user_stories_bdd' | 'use_cases' | 'traditional' | 'other';
export type IaUsage     = 'never' | 'sometimes' | 'frequently' | 'always';

export type RequirementDifficulty =
    | 'ambiguity' | 'missing_info' | 'acceptance_criteria'
    | 'too_technical' | 'business_rules' | 'dependencies'
    | 'estimation' | 'other';

export type BaselineIssue =
    | 'insufficient_info' | 'missing_acceptance' | 'unclear_value'
    | 'too_large' | 'other' | 'none';

// ── Dados coletados ───────────────────────────────────────────────────────────

export interface ProfileSection {
    role:        Role | null;
    experience:  Experience | null;
    frequency:   Frequency | null;
    methodology: Methodology | null;
}

export interface ExperienceSection {
    knowledgeLevel: number | null;         // 1–5
    hasTraining:    boolean | null;
    iaUsage:        IaUsage | null;
}

export interface PerceptionSection {
    requirementsClear:         number | null; // 1–5 Likert
    sufficientInfo:            number | null;
    wellDefinedAcceptance:     number | null;
    doubtsAriseFrequently:     number | null;
    reworkFromRequirements:    number | null;
    hasEfficientReviewProcess: number | null;
}

export interface ExpectationSection {
    difficulties:        RequirementDifficulty[];
    toolExpectation:     string;
}

export interface BaselineSection {
    qualityRating:   number | null;         // 1–5
    wouldChange:     boolean | null;
    suggestedChange: string;
    identifiedIssues: BaselineIssue[];
    confidenceLevel: number | null;         // 1–5
}

export interface OnboardingData {
    profile:     ProfileSection;
    experience:  ExperienceSection;
    perception:  PerceptionSection;
    expectation: ExpectationSection;
    baseline:    BaselineSection;
    completedAt: string;
}
