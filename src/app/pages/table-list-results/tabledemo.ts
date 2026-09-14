import {
    AnalysisResult,
    AnalysisStatus,
    CriterionResult,
    EvaluationStatus,
    OverallQuality
} from '@/app/models/analysis.model';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { AnalysisStateService } from '../service/analysis-state.service';

// ─── Tipos da API ─────────────────────────────────────────────────────────────

export interface ApiCriterionScore {
    status: string;
    score: number;
    reason: string;
    suggestion?: string;
}

export interface ApiInvestAnalysis {
    independent: ApiCriterionScore;
    negotiable: ApiCriterionScore;
    valuable: ApiCriterionScore;
    estimable: ApiCriterionScore;
    small: ApiCriterionScore;
    testable: ApiCriterionScore;
}

export interface ApiListResponse {
    items: AnalysisResult[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

// ─── Mock data no shape da API ────────────────────────────────────────────────

type InvestKey = keyof AnalysisResult['investAnalysis'];

/** Converte um score numérico para EvaluationStatus compatível com o modelo. */
function toStatus(score: number): EvaluationStatus {
    if (score >= 80) return 'approved';
    if (score >= 60) return 'warning';
    return 'rejected';
}

/** Converte um score numérico para OverallQuality compatível com o modelo. */
function toQuality(score: number): OverallQuality {
    if (score >= 85) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 55) return 'fair';
    return 'poor';
}

/** Converte um score numérico para AnalysisStatus compatível com o modelo. */
function toAnalysisStatus(score: number): AnalysisStatus {
    if (score >= 70) return 'completed';
    return 'error';
}

/** Cria um CriterionResult a partir de um score numérico. */
function makeCriterion(score: number): CriterionResult {
    return {
        status: toStatus(score),
        score,
        reason: '',
        suggestion: ''
    };
}

// ── factory principal ─────────────────────────────────────────────────────────

function makeItem(
    id: string,
    narrativa: string,
    overallScore: number,
    invest: Partial<Record<InvestKey, number>>,
    bddScores: number[],
    createdAt: string
): AnalysisResult {
    return {
        analysisId: id,
        status: toAnalysisStatus(overallScore),
        summary: {
            overallQuality: toQuality(overallScore),
            overallScore,
            principalProblems: ['texto ambiguo', 'falta de contexto'],
            principalStrengths: ['Título claro']
        },
        investAnalysis: {
            independent: makeCriterion(invest.independent ?? 80),
            negotiable: makeCriterion(invest.negotiable ?? 80),
            valuable: makeCriterion(invest.valuable ?? 80),
            estimable: makeCriterion(invest.estimable ?? 80),
            small: makeCriterion(invest.small ?? 80),
            testable: makeCriterion(invest.testable ?? 80)
        },
        acceptanceCriteriaAnalysis: bddScores.map((s, i) => ({
            criterionId: `${id}-AC${i + 1}`,
            overallQuality: toQuality(s),
            attributes: {
                unique: { status: toStatus(s), score: s, reason: '' },
                integral: { status: toStatus(s), score: s, reason: '' }
            },
            checklist: [], // ChecklistItem[] — preencha conforme necessário
            suggestedVersion: ''
        })),
        checklistAnalysis: [], // ChecklistItem[] — preencha conforme necessário
        improvedStory: {
            narrativa,
            acceptanceCriteria: []
        },
        execution: {
            model: 'claude-sonnet-4-6',
            provider: 'anthropic',
            promptVersion: 'v1.0.0',
            durationMs: 0
        },
        createdAt
    };
}

// ── dados de exemplo ──────────────────────────────────────────────────────────

export const MOCK_ANALYSES: AnalysisResult[] = [
    makeItem(
        'analysis-001',
        'Como cliente, eu quero recuperar minha senha, para conseguir acessar minha conta novamente.',
        85,
        { independent: 91, negotiable: 74, valuable: 96, estimable: 63, small: 79, testable: 87 },
        [92, 81, 76],
        '2025-06-01T10:00:00Z'
    ),
    makeItem(
        'analysis-002',
        'Como administrador, eu quero visualizar relatórios de acesso, para monitorar o uso do sistema.',
        72,
        { independent: 80, negotiable: 68, valuable: 78, estimable: 55, small: 70, testable: 82 },
        [88, 69],
        '2025-06-03T14:30:00Z'
    ),
    makeItem(
        'analysis-003',
        'Como usuário, eu quero filtrar produtos por categoria, para encontrar o que procuro mais rápido.',
        58,
        { independent: 60, negotiable: 55, valuable: 65, estimable: 50, small: 58, testable: 62 },
        [70, 55, 48, 61],
        '2025-06-05T09:15:00Z'
    )
];

const MOCK_RESPONSE: ApiListResponse = {
    total: 12,
    page: 1,
    size: 10,
    pages: 2,
    items: [
        makeItem(
            'US-001',
            'Como usuário, quero redefinir minha senha por e-mail',
            90,
            { independent: 91, negotiable: 88, valuable: 95, estimable: 87, small: 90, testable: 89 },
            [88, 92],
            '2025-06-10T10:00:00Z'
        ),
        makeItem(
            'US-002',
            'Como admin, quero exportar relatórios em PDF',
            66,
            { independent: 70, negotiable: 72, valuable: 68, estimable: 63, small: 65, testable: 58 },
            [69, 63],
            '2025-06-09T14:30:00Z'
        ),
        makeItem(
            'US-003',
            'Como cliente, quero visualizar meu histórico de pedidos',
            80,
            { independent: 78, negotiable: 82, valuable: 85, estimable: 76, small: 79, testable: 80 },
            [82, 78],
            '2025-06-08T09:15:00Z'
        ),
        makeItem(
            'US-004',
            'Como usuário, quero filtrar produtos por categoria',
            80,
            { independent: 85, negotiable: 83, valuable: 90, estimable: 78, small: 82, testable: 82 },
            [74, 80],
            '2025-06-07T16:00:00Z'
        ),
        makeItem(
            'US-005',
            'Como gestor, quero aprovar solicitações em lote',
            58,
            { independent: 60, negotiable: 62, valuable: 65, estimable: 55, small: 52, testable: 54 },
            [61, 58],
            '2025-06-06T11:00:00Z'
        ),
        makeItem(
            'US-006',
            'Como usuário, quero receber notificações push',
            94,
            { independent: 92, negotiable: 94, valuable: 96, estimable: 93, small: 95, testable: 94 },
            [95, 93],
            '2025-06-05T08:00:00Z'
        ),
        makeItem(
            'US-007',
            'Como vendedor, quero cadastrar novos produtos',
            71,
            { independent: 74, negotiable: 76, valuable: 78, estimable: 72, small: 70, testable: 66 },
            [68, 74],
            '2025-06-04T13:00:00Z'
        ),
        makeItem(
            'US-008',
            'Como suporte, quero visualizar logs de acesso do usuário',
            90,
            { independent: 88, negotiable: 90, valuable: 92, estimable: 87, small: 89, testable: 91 },
            [91, 89],
            '2025-06-03T10:30:00Z'
        ),
        makeItem(
            'US-009',
            'Como cliente, quero adicionar itens à lista de desejos',
            94,
            { independent: 96, negotiable: 95, valuable: 97, estimable: 94, small: 93, testable: 95 },
            [92, 96],
            '2025-06-02T15:00:00Z'
        ),
        makeItem(
            'US-010',
            'Como admin, quero gerenciar permissões de usuários',
            63,
            { independent: 65, negotiable: 60, valuable: 68, estimable: 62, small: 64, testable: 59 },
            [65, 61],
            '2025-06-01T09:00:00Z'
        )
    ]
};

// ─── Helpers de mapeamento ────────────────────────────────────────────────────

function investAvgScore(inv: ApiInvestAnalysis): number {
    const vals = [inv.independent, inv.negotiable, inv.valuable, inv.estimable, inv.small, inv.testable];
    return Math.round(vals.reduce((a, b) => a + b.score, 0) / vals.length);
}

function bddAvgScore(criteria: AnalysisResult['acceptanceCriteriaAnalysis']): number {
    if (!criteria.length) return 0;
    const allScores = criteria.flatMap((c) => Object.values(c.attributes).map((a) => a.score));
    return allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
}

function criticalInvestCriteria(inv: ApiInvestAnalysis): string[] {
    return (Object.entries(inv) as [keyof ApiInvestAnalysis, ApiCriterionScore][])
        .filter(([, v]) => v.score < 70)
        .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
}

// ─── Componente ───────────────────────────────────────────────────────────────

@Component({
    selector: 'app-user-stories-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        IconFieldModule,
        InputIconModule,
        SelectModule,
        MultiSelectModule,
        TooltipModule,
        PaginatorModule,
        SkeletonModule
    ],
    styles: `
        .stories-card {
            display: flex;
            flex-direction: column;
            height: calc(100vh - 160px);
            min-height: 600px;
        }

        .stories-table-wrapper {
            flex: 1;
            overflow: auto;
            min-height: 0;
        }

        .stories-paginator {
            flex-shrink: 0;
            border-top: 1px solid var(--p-surface-200);
        }

        :host ::ng-deep .dark .stories-paginator {
            border-top-color: var(--p-surface-700);
        }

        /* Garante que a tabela ocupe toda a altura disponível */
        :host ::ng-deep .stories-table-wrapper .p-datatable,
        :host ::ng-deep .stories-table-wrapper .p-datatable-wrapper {
            height: 100%;
        }
    `,
    template: `
        <!-- Card com altura fixa e flex column -->
        <div class="card stories-card p-0">
            <!-- ── Cabeçalho ── -->
            <div class="flex items-start justify-between p-6 pb-4">
                <div>
                    <div class="font-semibold text-xl mb-1">Histórias Avaliadas</div>
                    <p class="text-surface-500 dark:text-surface-400 text-base m-0">
                        {{ response()?.total ?? 0 }} histórias · {{ approvedCount() }} aprovadas ·
                        {{ rejectedCount() }} reprovadas
                    </p>
                </div>
                <button
                    pButton
                    label="Nova análise"
                    icon="pi pi-plus"
                    class="p-button-primary"
                    (click)="newAnalyze()"
                ></button>
            </div>

            <!-- ── Barra de filtros ── -->
            <div
                class="flex flex-col sm:flex-row gap-3 px-6 pb-4
                        border-b border-surface-200 dark:border-surface-700"
            >
                <p-iconfield class="flex-1">
                    <p-inputicon><i class="pi pi-search"></i></p-inputicon>
                    <input
                        pInputText
                        type="text"
                        [(ngModel)]="searchTerm"
                        placeholder="Buscar por ID ou narrativa…"
                        class="w-full"
                    />
                </p-iconfield>

                <p-select
                    [(ngModel)]="selectedStatus"
                    [options]="statusOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Todos os status"
                    [showClear]="true"
                    [style]="{ minWidth: '170px' }"
                />

                @if (searchTerm || selectedStatus !== null) {
                    <button
                        pButton
                        label="Limpar"
                        icon="pi pi-times"
                        class="p-button-outlined p-button-secondary"
                        (click)="clearFilters()"
                    ></button>
                }
            </div>

            <!-- ── Área scrollável da tabela ── -->
            <div class="stories-table-wrapper">
                <table class="w-full border-collapse text-base">
                    <!-- Cabeçalho fixo -->
                    <thead
                        class="sticky top-0 z-10 bg-surface-50 dark:bg-surface-800
                                  border-b border-surface-200 dark:border-surface-700"
                    >
                        <tr>
                            <th
                                class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 7rem"
                            >
                                ID
                            </th>
                            <th class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300">
                                Narrativa
                            </th>
                            <th
                                class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 9rem"
                            >
                                Avaliada em
                            </th>
                            <th
                                class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 8rem"
                            >
                                INVEST
                            </th>
                            <th
                                class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 8rem"
                            >
                                BDD
                            </th>
                            <th
                                class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 7rem"
                            >
                                Geral
                            </th>
                            <th
                                class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300
                                       whitespace-nowrap"
                                style="width: 9rem"
                            >
                                Status
                            </th>
                            <th style="width: 3.5rem"></th>
                        </tr>
                    </thead>

                    <tbody>
                        <!-- Estado de loading: skeletons -->
                        @if (loading()) {
                            @for (_ of skeletonRows; track $index) {
                                <tr class="border-b border-surface-100 dark:border-surface-700">
                                    <td class="px-4 py-3"><p-skeleton width="4rem" height="1rem" /></td>
                                    <td class="px-4 py-3"><p-skeleton height="1rem" /></td>
                                    <td class="px-4 py-3"><p-skeleton width="5rem" height="1rem" /></td>
                                    <td class="px-4 py-3 text-center">
                                        <p-skeleton width="3rem" height="1rem" styleClass="mx-auto" />
                                    </td>
                                    <td class="px-4 py-3 text-center">
                                        <p-skeleton width="3rem" height="1rem" styleClass="mx-auto" />
                                    </td>
                                    <td class="px-4 py-3 text-center">
                                        <p-skeleton
                                            width="2.5rem"
                                            height="2.5rem"
                                            shape="circle"
                                            styleClass="mx-auto"
                                        />
                                    </td>
                                    <td class="px-4 py-3 text-center">
                                        <p-skeleton
                                            width="5rem"
                                            height="1.5rem"
                                            borderRadius="2rem"
                                            styleClass="mx-auto"
                                        />
                                    </td>
                                    <td></td>
                                </tr>
                            }
                        } @else if (filteredItems().length === 0) {
                            <!-- Estado vazio -->
                            <tr>
                                <td colspan="8" class="text-center py-20">
                                    <div class="flex flex-col items-center gap-3 text-surface-400">
                                        <i class="pi pi-inbox text-4xl"></i>
                                        <span class="text-base">Nenhuma história encontrada.</span>
                                        @if (searchTerm || selectedStatus !== null) {
                                            <button
                                                pButton
                                                label="Limpar filtros"
                                                class="p-button-text p-button-sm"
                                                (click)="clearFilters()"
                                            ></button>
                                        }
                                    </div>
                                </td>
                            </tr>
                        } @else {
                            @for (item of filteredItems(); track item.analysisId) {
                                <tr
                                    class="border-b border-surface-100 dark:border-surface-700
                                           hover:bg-surface-50 dark:hover:bg-surface-800/50
                                           transition-colors duration-100"
                                >
                                    <!-- ID -->
                                    <td class="px-4 py-3">
                                        <span class="font-mono text-base font-semibold text-primary-500">
                                            {{ item.analysisId }}
                                        </span>
                                    </td>

                                    <!-- Narrativa + critérios críticos -->
                                    <td class="px-4 py-3">
                                        <div class="flex flex-col gap-1.5">
                                            <span class="text-base text-surface-800 dark:text-surface-100 leading-snug">
                                                {{ item.improvedStory.narrativa }}
                                            </span>
                                            @if (getCritical(item).length > 0) {
                                                <div class="flex flex-wrap gap-1">
                                                    @for (c of getCritical(item); track c) {
                                                        <span
                                                            class="text-[10px] font-semibold px-1.5 py-0.5 rounded
                                                                   bg-red-50 dark:bg-red-900/20
                                                                   text-red-600 dark:text-red-400"
                                                            [pTooltip]="c + ' abaixo de 70%'"
                                                            tooltipPosition="top"
                                                            >⚠ {{ c }}</span
                                                        >
                                                    }
                                                </div>
                                            }
                                        </div>
                                    </td>

                                    <!-- Data -->
                                    <td class="px-4 py-3">
                                        <span
                                            class="text-base text-surface-500 dark:text-surface-400 whitespace-nowrap"
                                        >
                                            {{ item.createdAt | date: 'dd/MM/yyyy' }}
                                        </span>
                                    </td>

                                    <!-- INVEST -->
                                    <td class="px-4 py-3">
                                        <div class="flex flex-col items-center gap-1">
                                            <span
                                                class="text-base font-bold"
                                                [style.color]="scoreHex(getInvestScore(item))"
                                            >
                                                {{ getInvestScore(item) }}%
                                            </span>
                                            <div
                                                class="w-14 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden"
                                            >
                                                <div
                                                    class="h-full rounded-full"
                                                    [style.width.%]="getInvestScore(item)"
                                                    [style.background-color]="scoreHex(getInvestScore(item))"
                                                ></div>
                                            </div>
                                        </div>
                                    </td>

                                    <!-- BDD -->
                                    <td class="px-4 py-3">
                                        <div class="flex flex-col items-center gap-1">
                                            <span
                                                class="text-base font-bold"
                                                [style.color]="scoreHex(getBddScore(item))"
                                            >
                                                {{ getBddScore(item) }}%
                                            </span>
                                            <div
                                                class="w-14 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden"
                                            >
                                                <div
                                                    class="h-full rounded-full"
                                                    [style.width.%]="getBddScore(item)"
                                                    [style.background-color]="scoreHex(getBddScore(item))"
                                                ></div>
                                            </div>
                                        </div>
                                    </td>

                                    <!-- Score Geral -->
                                    <td class="px-4 py-3 text-center">
                                        <span
                                            class="inline-flex items-center justify-center
                                                     w-10 h-10 rounded-full text-base font-black border-2"
                                            [style.border-color]="scoreHex(item.summary.overallScore)"
                                            [style.color]="scoreHex(item.summary.overallScore)"
                                        >
                                            {{ item.summary.overallScore }}
                                        </span>
                                    </td>

                                    <!-- Status -->
                                    <td class="px-4 py-3 text-center">
                                        @if (item.status === 'completed') {
                                            <span
                                                class="inline-flex items-center gap-1 text-base font-semibold
                                                         px-2.5 py-1 rounded-full
                                                         bg-green-50 dark:bg-green-900/20
                                                         text-green-700 dark:text-green-400"
                                            >
                                                <i class="pi pi-check text-[10px]"></i> Aprovada
                                            </span>
                                        } @else {
                                            <span
                                                class="inline-flex items-center gap-1 text-base font-semibold
                                                         px-2.5 py-1 rounded-full
                                                         bg-red-50 dark:bg-red-900/20
                                                         text-red-700 dark:text-red-400"
                                            >
                                                <i class="pi pi-times text-[10px]"></i> Reprovada
                                            </span>
                                        }
                                    </td>

                                    <!-- Ação -->
                                    <td class="px-4 py-3 text-center">
                                        <button
                                            pButton
                                            (click)="viewAnalysis(item)"
                                            icon="pi pi-eye"
                                            class="p-button-text p-button-sm p-button-secondary"
                                            pTooltip="Ver detalhes"
                                            tooltipPosition="left"
                                        ></button>
                                    </td>
                                </tr>
                            }
                        }
                    </tbody>
                </table>
            </div>

            <!-- ── Paginador fixo no rodapé ── -->
            <div class="stories-paginator px-4 py-2">
                <p-paginator
                    [rows]="pageSize"
                    [totalRecords]="response()?.total ?? 0"
                    [first]="(currentPage() - 1) * pageSize"
                    [rowsPerPageOptions]="[10, 20, 50]"
                    (onPageChange)="onPageChange($event)"
                    [showCurrentPageReport]="true"
                    currentPageReportTemplate="Exibindo {first}–{last} de {totalRecords} histórias"
                />
            </div>
        </div>
    `
})
export class UserStoriesList implements OnInit {
    response = signal<ApiListResponse | null>(null);
    loading = signal(true);
    currentPage = signal(1);
    pageSize = 10;
    searchTerm = '';
    selectedStatus: string | null = null;

    readonly skeletonRows = Array(10);

    readonly statusOptions = [
        { label: 'Aprovadas', value: 'approved' },
        { label: 'Reprovadas', value: 'rejected' }
    ];

    filteredItems = computed(() => {
        const items = this.response()?.items ?? [];
        return items.filter((item) => {
            const term = this.searchTerm.toLowerCase();
            const matchSearch =
                !term ||
                item.analysisId.toLowerCase().includes(term) ||
                item.improvedStory.narrativa.toLowerCase().includes(term);
            const matchStatus = !this.selectedStatus || item.status === this.selectedStatus;
            return matchSearch && matchStatus;
        });
    });

    approvedCount = computed(() => (this.response()?.items ?? []).filter((i) => i.status === 'completed').length);

    rejectedCount = computed(() => (this.response()?.items ?? []).filter((i) => i.status === 'error').length);

    ngOnInit() {
        this.loadPage(1);
    }

    loadPage(page: number) {
        this.loading.set(true);
        // Substitua pelo serviço real:
        // this.storyService.list({ page, size: this.pageSize }).subscribe(res => {
        //     this.response.set(res);
        //     this.loading.set(false);
        // });
        setTimeout(() => {
            this.response.set(MOCK_RESPONSE);
            this.currentPage.set(page);
            this.loading.set(false);
        }, 400);
    }

    onPageChange(event: PaginatorState) {
        const page = (event.page ?? 0) + 1;
        this.loadPage(page);
    }

    clearFilters() {
        this.searchTerm = '';
        this.selectedStatus = null;
    }

    // ── Helpers de extração de scores da API ──────────────────────────────────

    getInvestScore(item: AnalysisResult): number {
        return investAvgScore(item.investAnalysis);
    }

    getBddScore(item: AnalysisResult): number {
        return bddAvgScore(item.acceptanceCriteriaAnalysis);
    }

    getCritical(item: AnalysisResult): string[] {
        return criticalInvestCriteria(item.investAnalysis);
    }

    scoreHex(value: number): string {
        if (value >= 80) return '#22c55e';
        if (value >= 70) return '#f97316';
        return '#ef4444';
    }

    newAnalyze() {
        this.router.navigate(['/analyze-user-story']);
    }

    private readonly router = inject(Router);
    private readonly state = inject(AnalysisStateService);

    viewAnalysis(row: AnalysisResult): void {
        // 1. Salva o objeto completo no serviço de estado (evita HTTP desnecessário)
        this.state.set(row);
        // 2. Navega para a rota de detalhe
        this.router.navigate(['/analysis', row.analysisId]);
    }
}
