export type AnalysisStatus = 'completed' | 'error' | 'pending' | (string & {});

export type OverallQuality = 'excellent' | 'good' | 'fair' | 'poor' | (string & {});

export type InvestCriterionStatus = 'pass' | 'fail' | 'partial' | (string & {});

export interface UserStoryAcceptanceCriterionInput {
    id: string;
    title?: string;
    text: string;
}

export interface UserStoryInput {
    id?: string;
    title?: string;
    narrative: string;
    acceptanceCriteria?: UserStoryAcceptanceCriterionInput[];
}

export interface NormalizedUserStory {
    role: string;
    goal: string;
    benefit: string;
    narrative: string;
}

export interface AnalyzedUserStory {
    original: UserStoryInput;
    normalized: NormalizedUserStory;
}

export interface AnalysisSummary {
    overallQuality: OverallQuality;
    overallScore: number;
    investScore: number;
    acceptanceCriteriaScore: number;
    principalProblems: string[];
    principalStrengths: string[];
}

export interface InvestCriterionResult {
    status: InvestCriterionStatus;
    score: number;
    reason: string;
    suggestion: string | null;
}

export interface InvestAnalysis {
    independent: InvestCriterionResult;
    negotiable: InvestCriterionResult;
    valuable: InvestCriterionResult;
    estimable: InvestCriterionResult;
    small: InvestCriterionResult;
    testable: InvestCriterionResult;
}

export type InvestCriterionKey = keyof InvestAnalysis;

export interface AcceptanceCriterionAttribute {
    status: InvestCriterionStatus;
    score: number;
    reason: string;
}

export interface AcceptanceCriterionChecklistItem {
    question: string;
    scope: string;
    attribute: string;
    evaluation: string;
    reason: string;
}

export interface AcceptanceCriterionAnalysisItem {
    criterionId: string;
    overallQuality: OverallQuality;
    overallScore: number;
    attributes: Record<string, AcceptanceCriterionAttribute>;
    checklist: AcceptanceCriterionChecklistItem[];
    suggestedVersion: string;
}

export type AcceptanceCriteriaAnalysis = AcceptanceCriterionAnalysisItem[] | null;

export interface RewrittenAcceptanceCriterion {
    id: string;
    title: string;
    text: string;
}

export interface RewriteChange {
    field: string;
    type: string;
    reason: string;
    before: string;
    after: string;
}

export interface EmbeddedRewrite {
    title: string;
    narrative: string;
    role: string;
    goal: string;
    benefit: string;
    acceptanceCriteria: RewrittenAcceptanceCriterion[];
    changes: RewriteChange[];
}

export interface AnalysisMetadata {
    provider: string;
    model: string;
    promptVersions: Record<string, string>;
    durationMs: number;
    createdAt: string;
}

export interface AnalysisResult {
    analysisId: string;
    requestId: string;
    status: AnalysisStatus;
    userStory: AnalyzedUserStory;
    summary: AnalysisSummary;
    investAnalysis: InvestAnalysis;
    acceptanceCriteriaAnalysis: AcceptanceCriteriaAnalysis;
    rewrite: EmbeddedRewrite | null;
    metadata: AnalysisMetadata;
    title: string;
}

export interface AnalysisContext {
    domain?: string;
    product?: string;
    glossary?: string[];
    additionalInformation?: string;
}

export interface AnalysisOptions {
    language?: string;
    strictness?: 'low' | 'medium' | 'high';
    includeInvest?: boolean;
    includeAcceptanceCriteriaAnalysis?: boolean;
    includeRewrite?: boolean;
}

export interface AnalyzeUserStoryRequest {
    userStory: UserStoryInput;
    context?: AnalysisContext;
    options?: AnalysisOptions;
}

export interface RewriteOptions {
    language?: string;
    preserveBusinessIntent?: boolean;
    rewriteAcceptanceCriteria?: boolean;
}

export interface RewriteUserStoryRequest {
    analysisId?: string;
    userStory?: UserStoryInput;
    options?: RewriteOptions;
}

export interface RewriteUserStoryResponse {
    rewriteId: string;
    analysisId?: string;
    requestId: string;
    createdAt: string;
    original: UserStoryInput;
    rewritten: {
        title: string;
        narrative: string;
        role?: string;
        goal?: string;
        benefit?: string;
        acceptanceCriteria: RewrittenAcceptanceCriterion[];
    };
    changes: RewriteChange[];
}

export const INVEST_ORDER: InvestCriterionKey[] = [
    'independent',
    'negotiable',
    'valuable',
    'estimable',
    'small',
    'testable'
];

export const INVEST_LABELS: Record<InvestCriterionKey, string> = {
    independent: 'Independent',
    negotiable: 'Negotiable',
    valuable: 'Valuable',
    estimable: 'Estimable',
    small: 'Small',
    testable: 'Testable'
};

export const INVEST_SUBTITLES: Record<InvestCriterionKey, string> = {
    independent: 'Independente',
    negotiable: 'Negociável',
    valuable: 'Valorosa',
    estimable: 'Estimável',
    small: 'Pequena',
    testable: 'Testável'
};
