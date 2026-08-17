export type AnalysisStatus = 'completed' | 'error' | 'pending';
export type EvaluationStatus = 'approved' | 'rejected' | 'warning';
export type OverallQuality = 'excellent' | 'good' | 'fair' | 'poor';

export interface CriterionResult {
    status: EvaluationStatus;
    score: number;
    reason: string;
    suggestion?: string;
}

export interface ChecklistItem {
    pergunta: string;
    escopo: string;
    atributo: string;
    avaliacao: string;
    justificativa: string;
}

export interface AcceptanceCriterionAnalysis {
    criterionId: string;
    overallQuality: OverallQuality;
    attributes: Record<string, { status: EvaluationStatus; score: number; reason: string }>;
    checklist: ChecklistItem[];
    suggestedVersion: string;
}

export interface AnalysisResult {
    analysisId: string;
    status: AnalysisStatus;
    summary: {
        overallQuality: OverallQuality;
        overallScore: number;
        principalProblems: string[];
        principalStrengths: string[];
    };
    investAnalysis: {
        independent: CriterionResult;
        negotiable:  CriterionResult;
        valuable:    CriterionResult;
        estimable:   CriterionResult;
        small:       CriterionResult;
        testable:    CriterionResult;
    };
    acceptanceCriteriaAnalysis: AcceptanceCriterionAnalysis[];
    checklistAnalysis: ChecklistItem[];
    improvedStory: {
        narrativa: string;
        acceptanceCriteria: string[];
    };
    execution: {
        model: string;
        provider: string;
        promptVersion: string;
        durationMs: number;
    };
    createdAt: string;
}
