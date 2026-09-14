import { AnalysisResult, CriterionResult, EvaluationStatus, OverallQuality } from '@/app/models/analysis.model';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { AnalysisStateService } from '../service/analysis-state.service';
import { LgpdConsentService } from '../service/lgpd-consent.service';

function scoreClasses(score: number): { bar: string; text: string } {
    if (score >= 85) return { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' };
    if (score >= 70) return { bar: 'bg-sky-500', text: 'text-sky-600    dark:text-sky-400' };
    if (score >= 55) return { bar: 'bg-amber-400', text: 'text-amber-600  dark:text-amber-400' };
    return { bar: 'bg-rose-500', text: 'text-rose-600   dark:text-rose-400' };
}

const STATUS_META: Record<
    EvaluationStatus,
    { label: string; icon: string; severity: string; bgClass: string; textClass: string }
> = {
    approved: {
        label: 'Aprovado',
        icon: 'pi pi-check-circle',
        severity: 'success',
        bgClass: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
        textClass: 'text-emerald-700 dark:text-emerald-300'
    },
    warning: {
        label: 'Atenção',
        icon: 'pi pi-exclamation-triangle',
        severity: 'warn',
        bgClass: 'bg-amber-50  dark:bg-amber-900/20  border-amber-200  dark:border-amber-800',
        textClass: 'text-amber-700  dark:text-amber-300'
    },
    rejected: {
        label: 'Reprovado',
        icon: 'pi pi-times-circle',
        severity: 'danger',
        bgClass: 'bg-rose-50   dark:bg-rose-900/20   border-rose-200   dark:border-rose-800',
        textClass: 'text-rose-700   dark:text-rose-300'
    }
};

const QUALITY_META: Record<
    OverallQuality,
    { label: string; icon: string; bgClass: string; textClass: string; borderClass: string }
> = {
    excellent: {
        label: 'Excelente',
        icon: '🏆',
        bgClass: 'bg-emerald-50 dark:bg-emerald-900/20',
        textClass: 'text-emerald-700 dark:text-emerald-300',
        borderClass: 'border-emerald-300 dark:border-emerald-700'
    },
    good: {
        label: 'Boa',
        icon: '✅',
        bgClass: 'bg-sky-50     dark:bg-sky-900/20',
        textClass: 'text-sky-700     dark:text-sky-300',
        borderClass: 'border-sky-300     dark:border-sky-700'
    },
    fair: {
        label: 'Regular',
        icon: '⚠️',
        bgClass: 'bg-amber-50  dark:bg-amber-900/20',
        textClass: 'text-amber-700  dark:text-amber-300',
        borderClass: 'border-amber-300  dark:border-amber-700'
    },
    poor: {
        label: 'Ruim',
        icon: '❌',
        bgClass: 'bg-rose-50   dark:bg-rose-900/20',
        textClass: 'text-rose-700   dark:text-rose-300',
        borderClass: 'border-rose-300   dark:border-rose-700'
    }
};

const INVEST_LABELS: Record<string, string> = {
    independent: 'Independent',
    negotiable: 'Negotiable',
    valuable: 'Valuable',
    estimable: 'Estimable',
    small: 'Small',
    testable: 'Testable'
};

const INVEST_SUBTITLES: Record<string, string> = {
    independent: 'Independente',
    negotiable: 'Negociável',
    valuable: 'Valorosa',
    estimable: 'Estimável',
    small: 'Pequena',
    testable: 'Testável'
};

@Component({
    selector: 'app-analysis-result',
    standalone: true,
    imports: [ButtonModule, TooltipModule, TagModule, RouterModule, DatePipe, NgTemplateOutlet],
    template: `
        @if (result()) {
            <div class="flex flex-col gap-6 h-full overflow-auto p-4">
                <div class="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <button
                                pButton
                                type="button"
                                icon="pi pi-arrow-left"
                                [text]="true"
                                size="small"
                                severity="secondary"
                                (click)="goBack()"
                                pTooltip="Voltar à listagem"
                            ></button>
                            <span
                                class="font-mono text-base text-surface-400 dark:text-surface-500
                                     tracking-widest"
                            >
                                ID {{ result()!.analysisId }}
                            </span>
                        </div>
                        <h2 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Resultado da Análise</h2>
                        <p class="text-base text-surface-400 dark:text-surface-500 mt-0.5">
                            {{ result()!.createdAt | date: 'dd/MM/yyyy HH:mm' }}
                            · {{ result()!.execution.model }} · {{ result()!.execution.durationMs }}ms
                        </p>
                    </div>

                    <div
                        class="flex items-center gap-3 px-5 py-4 rounded-2xl border"
                        [class]="qualityMeta().bgClass + ' ' + qualityMeta().borderClass"
                    >
                        <span class="text-3xl">{{ qualityMeta().icon }}</span>
                        <div>
                            <p class="text-base font-mono uppercase tracking-widest" [class]="qualityMeta().textClass">
                                qualidade geral
                            </p>
                            <div class="flex items-baseline gap-2">
                                <span class="text-3xl font-black leading-none" [class]="qualityMeta().textClass">
                                    {{ result()!.summary.overallScore }}%
                                </span>
                                <span class="text-base font-semibold" [class]="qualityMeta().textClass">
                                    {{ qualityMeta().label }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="card flex flex-col gap-3 h-full">
                        <div class="flex items-center gap-2">
                            <span
                                class="w-6 h-6 rounded-md bg-emerald-100 dark:bg-emerald-900/40
                                     flex items-center justify-center text-base"
                                >✦</span
                            >
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                Pontos Fortes
                            </span>
                        </div>
                        <ul class="flex flex-col gap-2">
                            @for (s of result()!.summary.principalStrengths; track s) {
                                <li
                                    class="flex items-start gap-2 text-base
                                       text-surface-700 dark:text-surface-300 leading-relaxed"
                                >
                                    <span class="text-emerald-500 shrink-0 mt-0.5 font-bold">›</span>
                                    {{ s }}
                                </li>
                            }
                        </ul>
                    </div>

                    <div class="card flex flex-col gap-3 h-full">
                        <div class="flex items-center gap-2">
                            <span
                                class="w-6 h-6 rounded-md bg-rose-100 dark:bg-rose-900/40
                                     flex items-center justify-center text-base"
                                >⚠</span
                            >
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                Problemas Identificados
                            </span>
                        </div>
                        <ul class="flex flex-col gap-2">
                            @for (p of result()!.summary.principalProblems; track p) {
                                <li
                                    class="flex items-start gap-2 text-base
                                       text-surface-700 dark:text-surface-300 leading-relaxed"
                                >
                                    <span class="text-rose-500 shrink-0 mt-0.5 font-bold">›</span>
                                    {{ p }}
                                </li>
                            }
                        </ul>
                    </div>
                </div>

                <div>
                    <div class="card flex flex-col gap-5">
                        <div class="flex items-center gap-2">
                            <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">01</span>
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                Análise INVEST
                            </span>
                            <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                            <span class="text-base font-bold" [class]="investAvgClasses().text">
                                {{ investAverage() }}% média
                            </span>
                        </div>

                        <div class="h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden -mt-2">
                            <div
                                class="h-full rounded-full transition-all duration-700"
                                [class]="investAvgClasses().bar"
                                [style.width.%]="investAverage()"
                            ></div>
                        </div>

                        <div class="flex flex-col gap-3">
                            @for (key of investKeys; track key) {
                                @let criterion = getInvest(key);
                                @let meta = getStatusMeta(criterion.status);
                                @let sc = scoreClasses(criterion.score);

                                <div class="rounded-xl border overflow-hidden" [class]="meta.bgClass">
                                    <div class="flex items-center gap-3 px-4 pt-3 pb-2">
                                        <i class="text-base shrink-0" [class]="meta.icon + ' ' + meta.textClass"></i>

                                        <div class="flex-1 min-w-0">
                                            <div class="flex items-center gap-2 flex-wrap">
                                                <span class="text-base font-bold text-surface-900 dark:text-surface-0">
                                                    {{ investLabel(key) }}
                                                </span>
                                                <span class="text-base text-surface-400 dark:text-surface-500">
                                                    {{ investSubtitle(key) }}
                                                </span>
                                            </div>
                                        </div>

                                        <span class="text-base font-black shrink-0" [class]="sc.text">
                                            {{ criterion.score }}%
                                        </span>
                                    </div>

                                    <div
                                        class="mx-4 mb-3 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden"
                                    >
                                        <div
                                            class="h-full rounded-full"
                                            [class]="sc.bar"
                                            [style.width.%]="criterion.score"
                                        ></div>
                                    </div>

                                    <div class="px-4 pb-4 flex flex-col gap-2">
                                        <p class="text-base text-surface-700 dark:text-surface-300 leading-relaxed">
                                            {{ criterion.reason }}
                                        </p>
                                        @if (criterion.suggestion) {
                                            <div
                                                class="flex items-start gap-2 p-2 rounded-lg
                                                bg-white/60 dark:bg-black/20"
                                            >
                                                <span class="text-primary-500 text-base shrink-0 mt-0.5">💡</span>
                                                <p
                                                    class="text-base text-surface-600 dark:text-surface-400 leading-relaxed italic"
                                                >
                                                    {{ criterion.suggestion }}
                                                </p>
                                            </div>
                                        }
                                    </div>
                                </div>
                            }
                        </div>
                    </div>

                    @if (result()!.acceptanceCriteriaAnalysis.length > 0) {
                        <div class="card flex flex-col gap-5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">02</span>
                                <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                    Análise dos Critérios de Aceite
                                </span>
                                <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                            </div>

                            <div class="flex flex-col gap-4">
                                @for (
                                    ca of result()!.acceptanceCriteriaAnalysis;
                                    track ca.criterionId;
                                    let i = $index
                                ) {
                                    @let qMeta = QUALITY_META[ca.overallQuality];

                                    <div
                                        class="rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden"
                                    >
                                        <div
                                            class="flex items-center gap-3 px-4 py-3
                                            bg-surface-50 dark:bg-surface-900
                                            border-b border-surface-200 dark:border-surface-700"
                                        >
                                            <span
                                                class="font-mono text-base font-bold
                                                 text-surface-400 dark:text-surface-600 w-5"
                                            >
                                                #{{ i + 1 }}
                                            </span>
                                            <span
                                                class="text-base font-semibold text-surface-900 dark:text-surface-0 flex-1"
                                            >
                                                Critério {{ ca.criterionId }}
                                            </span>
                                            <span
                                                class="text-base font-medium px-2 py-0.5 rounded-full border"
                                                [class]="
                                                    qMeta.bgClass + ' ' + qMeta.textClass + ' ' + qMeta.borderClass
                                                "
                                            >
                                                {{ qMeta.icon }} {{ qMeta.label }}
                                            </span>
                                        </div>

                                        @if (objectEntries(ca.attributes).length > 0) {
                                            <div
                                                class="px-4 py-3 flex flex-col gap-2
                                                border-b border-surface-200 dark:border-surface-700"
                                            >
                                                <p
                                                    class="text-base font-semibold uppercase tracking-wider
                                                   text-surface-400 dark:text-surface-500 mb-1"
                                                >
                                                    Atributos
                                                </p>
                                                @for (entry of objectEntries(ca.attributes); track entry[0]) {
                                                    @let attrMeta = getStatusMeta(entry[1].status);
                                                    @let attrSc = scoreClasses(entry[1].score);
                                                    <div class="flex items-start gap-3">
                                                        <i
                                                            class="text-base mt-0.5 shrink-0"
                                                            [class]="attrMeta.icon + ' ' + attrMeta.textClass"
                                                        ></i>
                                                        <div class="flex-1 min-w-0">
                                                            <div class="flex items-center gap-2 mb-0.5">
                                                                <span
                                                                    class="text-base font-semibold
                                                                     text-surface-800 dark:text-surface-200"
                                                                >
                                                                    {{ entry[0] }}
                                                                </span>
                                                                <span class="text-base font-bold" [class]="attrSc.text">
                                                                    {{ entry[1].score }}%
                                                                </span>
                                                            </div>
                                                            <p
                                                                class="text-base text-surface-500 dark:text-surface-400
                                                               leading-relaxed"
                                                            >
                                                                {{ entry[1].reason }}
                                                            </p>
                                                        </div>
                                                    </div>
                                                }
                                            </div>
                                        }

                                        @if (ca.checklist.length > 0) {
                                            <div class="px-4 py-3 border-b border-surface-200 dark:border-surface-700">
                                                <p
                                                    class="text-base font-semibold uppercase tracking-wider
                                                   text-surface-400 dark:text-surface-500 mb-2"
                                                >
                                                    Checklist
                                                </p>
                                                <div class="flex flex-col gap-2">
                                                    @for (item of ca.checklist; track item.pergunta) {
                                                        <ng-container
                                                            *ngTemplateOutlet="
                                                                checklistRow;
                                                                context: { $implicit: item }
                                                            "
                                                        >
                                                        </ng-container>
                                                    }
                                                </div>
                                            </div>
                                        }

                                        @if (ca.suggestedVersion) {
                                            <div class="px-4 py-3">
                                                <p
                                                    class="text-base font-semibold uppercase tracking-wider
                                                   text-surface-400 dark:text-surface-500 mb-2"
                                                >
                                                    Versão Sugerida
                                                </p>
                                                <div
                                                    class="p-3 rounded-lg
                                                    bg-primary-50 dark:bg-primary-900/20
                                                    border border-primary-200 dark:border-primary-800"
                                                >
                                                    <p
                                                        class="text-base text-primary-900 dark:text-primary-200
                                                       italic leading-relaxed"
                                                    >
                                                        {{ ca.suggestedVersion }}
                                                    </p>
                                                </div>
                                            </div>
                                        }
                                    </div>
                                }
                            </div>
                        </div>
                    }

                    @if (result()!.checklistAnalysis.length > 0) {
                        <div class="card flex flex-col gap-5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">03</span>
                                <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                    Checklist de Qualidade BDD
                                </span>
                                <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                                <span class="text-base text-surface-400">
                                    {{ result()!.checklistAnalysis.length }} itens
                                </span>
                            </div>

                            <div class="flex gap-2 flex-wrap">
                                @for (f of checklistFilters; track f.value) {
                                    <button
                                        type="button"
                                        (click)="activeChecklistFilter.set(f.value)"
                                        class="px-3 py-1 rounded-full text-base font-medium border transition-colors duration-150"
                                        [class]="
                                            activeChecklistFilter() === f.value
                                                ? f.activeClass
                                                : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800'
                                        "
                                    >
                                        {{ f.label }}
                                        <span class="ml-1 font-mono text-base"> ({{ checklistCount(f.value) }}) </span>
                                    </button>
                                }
                            </div>

                            <div class="flex flex-col gap-2">
                                @for (item of filteredChecklist(); track item.pergunta) {
                                    <ng-container *ngTemplateOutlet="checklistRow; context: { $implicit: item }">
                                    </ng-container>
                                }
                            </div>
                        </div>
                    }

                    @if (result()!.improvedStory.narrativa) {
                        <div class="card flex flex-col gap-5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">04</span>
                                <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                    História Melhorada
                                </span>
                                <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                                <button
                                    pButton
                                    type="button"
                                    label="Copiar"
                                    icon="pi pi-copy"
                                    size="small"
                                    severity="secondary"
                                    [text]="true"
                                    (click)="copyImprovedStory()"
                                ></button>
                            </div>

                            <div
                                class="p-5 rounded-xl
                                bg-primary-50 dark:bg-primary-900/20
                                border border-primary-200 dark:border-primary-800"
                            >
                                <p
                                    class="text-base font-medium font-mono text-primary-400 dark:text-primary-500
                                   uppercase tracking-widest mb-2"
                                >
                                    narrativa
                                </p>
                                <p
                                    class="text-base text-primary-900 dark:text-primary-200
                                   italic leading-relaxed"
                                >
                                    {{ result()!.improvedStory.narrativa }}
                                </p>
                            </div>

                            @if (result()!.improvedStory.acceptanceCriteria.length > 0) {
                                <div class="flex flex-col gap-2">
                                    <p class="text-base font-semibold text-surface-700 dark:text-surface-300">
                                        Critérios de aceite sugeridos
                                    </p>
                                    @for (ac of result()!.improvedStory.acceptanceCriteria; track ac; let i = $index) {
                                        <div
                                            class="flex items-start gap-3 p-3 rounded-lg
                                            bg-surface-50 dark:bg-surface-900
                                            border border-surface-200 dark:border-surface-700"
                                        >
                                            <span
                                                class="font-mono text-base font-bold
                                                 text-surface-400 dark:text-surface-600 shrink-0 mt-0.5 w-5 text-right"
                                            >
                                                {{ i + 1 }}
                                            </span>
                                            <p class="text-base text-surface-700 dark:text-surface-300 leading-relaxed">
                                                {{ ac }}
                                            </p>
                                        </div>
                                    }
                                </div>
                            }
                        </div>
                    }

                    <div class="flex flex-wrap gap-4 px-1 pb-4">
                        @for (meta of executionMeta(); track meta.label) {
                            <div class="flex items-center gap-1.5">
                                <i class="text-base text-surface-400 pi" [class]="meta.icon"></i>
                                <span class="text-base text-surface-400 dark:text-surface-500">
                                    {{ meta.label }}:
                                </span>
                                <span class="text-base font-medium text-surface-600 dark:text-surface-400 font-mono">
                                    {{ meta.value }}
                                </span>
                            </div>
                        }
                    </div>
                </div>
            </div>

            <ng-template #checklistRow let-item>
                <div
                    class="flex items-start gap-3 p-3 rounded-lg
                        border transition-colors duration-150"
                    [class]="checklistRowClass(item.avaliacao)"
                >
                    <span class="shrink-0 mt-0.5 text-base">
                        {{ checklistIcon(item.avaliacao) }}
                    </span>

                    <div class="flex-1 min-w-0 flex flex-col gap-1">
                        <div class="flex items-start gap-2 flex-wrap">
                            <p class="text-base text-surface-800 dark:text-surface-200 leading-relaxed flex-1">
                                {{ item.pergunta }}
                            </p>
                            <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                                <span
                                    class="text-base px-1.5 py-0.5 rounded font-medium
                                         bg-surface-200 dark:bg-surface-700
                                         text-surface-600 dark:text-surface-400"
                                >
                                    {{ item.escopo }}
                                </span>
                                <span
                                    class="text-base px-1.5 py-0.5 rounded font-medium
                                         bg-surface-100 dark:bg-surface-800
                                         text-surface-500 dark:text-surface-500"
                                >
                                    {{ item.atributo }}
                                </span>
                            </div>
                        </div>

                        @if (item.justificativa) {
                            <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed italic">
                                {{ item.justificativa }}
                            </p>
                        }
                    </div>
                </div>
            </ng-template>
        } @else {
            <div class="flex flex-col items-center justify-center gap-4 py-24 text-center">
                <span class="text-5xl">🔍</span>
                <p class="text-lg font-semibold text-surface-700 dark:text-surface-300">Nenhum resultado encontrado</p>
                <p class="text-base text-surface-400 dark:text-surface-500 max-w-sm">
                    Não foi possível carregar a análise. Volte à listagem e tente novamente.
                </p>
                <button
                    pButton
                    type="button"
                    [label]="dataAllowed() ? 'Voltar à listagem de histórias' : 'Analisar história'"
                    icon="pi pi-arrow-left"
                    severity="secondary"
                    (click)="goBack()"
                ></button>
            </div>
        }
    `
})
export class AnalysisResultComponent implements OnInit {
    result = signal<AnalysisResult | null>(null);

    activeChecklistFilter = signal<string>('todos');
    private readonly consent = inject(LgpdConsentService);

    dataAllowed = computed(() => {
        return this.consent.isGranted();
    });

    readonly checklistFilters = [
        {
            label: 'Todos',
            value: 'todos',
            activeClass:
                'border-primary-400 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
        },
        {
            label: 'Aprovados',
            value: 'aprovado',
            activeClass:
                'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
        },
        {
            label: 'Atenção',
            value: 'atencao',
            activeClass: 'border-amber-400   bg-amber-50   dark:bg-amber-900/30   text-amber-700   dark:text-amber-300'
        },
        {
            label: 'Reprovados',
            value: 'reprovado',
            activeClass: 'border-rose-400    bg-rose-50    dark:bg-rose-900/30    text-rose-700    dark:text-rose-300'
        }
    ];

    readonly investKeys = ['independent', 'negotiable', 'valuable', 'estimable', 'small', 'testable'] as const;

    readonly QUALITY_META = QUALITY_META;
    readonly scoreClasses = scoreClasses;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly state: AnalysisStateService
    ) {}

    async ngOnInit(): Promise<void> {
        const cached = this.state.get();
        if (cached) {
            this.result.set(cached);
            return;
        }

        const id = this.route.snapshot.paramMap.get('id');
        if (!id) {
            return;
        }

        try {
            const fromFirestore = await this.state.fetchById(id);
            if (fromFirestore) {
                this.result.set(fromFirestore);

                this.state.set(fromFirestore);
            }
        } catch (err) {
            console.error('[AnalysisResult] fetchById error:', err);
        }
    }

    qualityMeta = computed(() => {
        const r = this.result();
        if (!r) return QUALITY_META.fair;
        return QUALITY_META[r.summary.overallQuality] ?? QUALITY_META.fair;
    });

    investAverage = computed(() => {
        const r = this.result();
        if (!r) return 0;
        const keys = this.investKeys;
        const sum = keys.reduce((acc, k) => acc + (r.investAnalysis[k]?.score ?? 0), 0);
        return Math.round(sum / keys.length);
    });

    investAvgClasses = computed(() => scoreClasses(this.investAverage()));

    filteredChecklist = computed(() => {
        const r = this.result();
        if (!r) return [];
        const list = r.checklistAnalysis;
        const f = this.activeChecklistFilter();
        if (f === 'todos') return list;
        const map: Record<string, string[]> = {
            aprovado: ['sim', 'aprovado', 'yes'],
            atencao: ['parcial', 'atencao', 'warning'],
            reprovado: ['nao', 'reprovado', 'no']
        };
        const tokens = map[f] ?? [];
        return list.filter((i) => tokens.some((t) => i.avaliacao?.toLowerCase().includes(t)));
    });

    executionMeta = computed(() => {
        const ex = this.result()?.execution;
        if (!ex) return [];
        return [
            { icon: 'pi-microchip-ai', label: 'Modelo', value: ex.model },
            { icon: 'pi-server', label: 'Provider', value: ex.provider },
            { icon: 'pi-tag', label: 'Prompt', value: ex.promptVersion },
            { icon: 'pi-clock', label: 'Duração', value: `${ex.durationMs}ms` }
        ];
    });

    getInvest(key: (typeof this.investKeys)[number]): CriterionResult {
        return this.result()!.investAnalysis[key];
    }

    getStatusMeta(status: string) {
        return STATUS_META[status as EvaluationStatus] ?? STATUS_META.warning;
    }

    investLabel(key: string): string {
        return INVEST_LABELS[key] ?? key;
    }
    investSubtitle(key: string): string {
        return INVEST_SUBTITLES[key] ?? '';
    }

    objectEntries<T>(obj: Record<string, T>): [string, T][] {
        return Object.entries(obj);
    }

    checklistCount(filter: string): number {
        const list = this.result()?.checklistAnalysis ?? [];
        if (filter === 'todos') return list.length;
        const map: Record<string, string[]> = {
            aprovado: ['sim', 'aprovado', 'yes'],
            atencao: ['parcial', 'atencao', 'warning'],
            reprovado: ['nao', 'reprovado', 'no']
        };
        const tokens = map[filter] ?? [];
        return list.filter((i) => tokens.some((t) => i.avaliacao?.toLowerCase().includes(t))).length;
    }

    checklistRowClass(avaliacao: string): string {
        const v = avaliacao?.toLowerCase() ?? '';
        if (['sim', 'aprovado', 'yes'].some((t) => v.includes(t)))
            return 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800';
        if (['parcial', 'atencao', 'warning'].some((t) => v.includes(t)))
            return 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800';
        if (['nao', 'reprovado', 'no'].some((t) => v.includes(t)))
            return 'bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-800';
        return 'bg-surface-50 dark:bg-surface-900 border-surface-200 dark:border-surface-700';
    }

    checklistIcon(avaliacao: string): string {
        const v = avaliacao?.toLowerCase() ?? '';
        if (['sim', 'aprovado', 'yes'].some((t) => v.includes(t))) return '✅';
        if (['parcial', 'atencao', 'warning'].some((t) => v.includes(t))) return '⚠️';
        if (['nao', 'reprovado', 'no'].some((t) => v.includes(t))) return '❌';
        return '○';
    }

    copyImprovedStory(): void {
        const s = this.result()?.improvedStory;
        if (!s) return;
        const text = [
            s.narrativa,
            '',
            'Critérios de aceite:',
            ...s.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac}`)
        ].join('\n');
        navigator.clipboard.writeText(text);
    }

    goBack(): void {
        const route = this.dataAllowed() ? '/table' : '/analyze-user-story';
        this.router.navigate([route]);
    }
}
