export interface PaginatedResponse {
    items: Items[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

export interface Items {
    analysisId: string;
    status: string;
    summary: Summary;
    investAnalysis: InvestAnalysis;
    acceptanceCriteriaAnalysis: AcceptanceCriterion[];
    checklistAnalysis: ChecklistItem[];
    improvedStory: ImprovedStory;
    execution: Execution;
    createdAt: string;
}

export interface AnalysisResponse {
    analysisId: string;
    status: string;
    summary: Summary;
    investAnalysis: InvestAnalysis;
    acceptanceCriteriaAnalysis: AcceptanceCriterion[];
    checklistAnalysi: ChecklistItem[];
    improvedStory: ImprovedStory;
    execution: Execution;
    createdAt: string;
}

export interface AnalysisRequest {
    story: Story;
    acceptanceCriteria: AcceptanceCriterion[];
    options: Options;
    context: Context;
}

export interface AcceptanceCriterion {
    id: string;
    texto: string;
}

export interface BddAttribute {
    status: string;
    score: number;
    reason: string;
}

export interface Context {
    dominio: string | null;
    glossario: string[];
}

export interface ChecklistItem {
    pergunta: string;
    escopo: string;
    atributo: string;
    avaliacao: string;
    justificativa: string;
}

export interface Execution {
    model: string;
    provider: string;
    promptVersion: string;
    durationMs: number;
}

export interface HTTPValidationError {
    detail: ValidationError;
}

export interface ImprovedStory {
    narrativa: string;
    acceptanceCriteria: string[];
}

export interface Options {
    avaliarInvest: boolean;
    avaliarCriteriosAceite: boolean;
    gerarSugestaoMelhoria: boolean;
    idioma: string;
    nivelRigor: string;
}

export interface InvestAnalysis {
    independent: InvestAttribute;
    negotiable: InvestAttribute;
    valuable: InvestAttribute;
    estimable: InvestAttribute;
    small: InvestAttribute;
    testable: InvestAttribute;
}

export interface InvestAttribute {
    status: string;
    score: number;
    reason: string;
    suggestion: string | null;
}

export interface Story {
    id: string;
    titulo: string;
    papel: string;
    objetivo: string;
    beneficio: string;
    narrativa: string;
}

export interface Summary {
    overallQuality: string;
    overallScore: number;
    principalProblems: any[];
    principalStrengths: any[];
}

export interface ValidationError {
    locExpand: string[];
    msg: string;
    type: string;
    input: any;
    ctx: object;
}
