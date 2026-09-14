import {
    BeforeAfterSection,
    ComparisonAnswer,
    EaseOfUseSection,
    GeneralEvaluationSection,
    LearningSection,
    PerceivedUsefulnessSection,
    PostUsageData,
    PracticalApplicationSection,
    QualityAttribute
} from '@/app/models/post-usage.model';
import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SessionService } from '../service/session.service';

interface LikertItem<S> {
    label: string;
    field: keyof S;
}
interface SelectOption<T> {
    label: string;
    value: T;
}

// ── Defaults ──────────────────────────────────────────────────────────────────

const defaultEase = (): EaseOfUseSection => ({
    interfaceEasy: null,
    easyToUse: null,
    clearlyOrganized: null,
    feedbackEasyToRead: null,
    completedWithoutIssue: null
});
const defaultUsefulness = (): PerceivedUsefulnessSection => ({
    foundNewProblems: null,
    suggestionsUseful: null,
    feedbackRelevant: null,
    moreRigorousAnalysis: null,
    increasedConfidence: null
});
const defaultLearning = (): LearningSection => ({
    betterUnderstandQuality: null,
    helpsWriteBetter: null,
    willProduceBetter: null,
    helpsJuniors: null
});
const defaultPractical = (): PracticalApplicationSection => ({
    wouldUseAtWork: null,
    wouldRecommend: null,
    reducesQualityProblems: null,
    improvesCommunication: null,
    reducesRework: null
});
const defaultGeneral = (): GeneralEvaluationSection => ({
    overallRating: null,
    mostUsefulFeature: '',
    improvements: '',
    disagreedFeedback: '',
    mostImportantAttribute: null
});
const defaultBefore = (): BeforeAfterSection => ({
    confidenceBefore: null,
    confidenceAfter: null,
    reflectedOnNewAspects: null,
    willUseWithoutTool: null
});

// ── Componente ────────────────────────────────────────────────────────────────

@Component({
    selector: 'app-post-usage',
    standalone: true,
    imports: [FormsModule, ButtonModule, TextareaModule, InputTextModule, NgTemplateOutlet],
    template: `
        <div
            class="fixed inset-0 z-1000 flex items-center justify-center
                bg-black/50 backdrop-blur-sm px-4 py-6"
        >
            <div
                class="relative w-full max-w-2xl max-h-[90vh] flex flex-col
                    bg-white dark:bg-surface-900
                    rounded-2xl shadow-2xl overflow-hidden"
            >
                <!-- ── Cabeçalho ──────────────────────────────────────────── -->
                <div
                    class="shrink-0 px-6 pt-6 pb-4
                        border-b border-surface-200 dark:border-surface-700"
                >
                    <div class="flex items-center gap-3 mb-4">
                        <div
                            class="flex-1 h-1.5 bg-surface-200 dark:bg-surface-700
                                rounded-full overflow-hidden"
                        >
                            <div
                                class="h-full bg-primary-500 rounded-full transition-all duration-500"
                                [style.width.%]="progressPercent()"
                            ></div>
                        </div>
                        <span class="font-mono text-base text-surface-400 shrink-0">
                            {{ currentStep() + 1 }} / {{ totalSteps }}
                        </span>
                    </div>

                    <div class="flex items-center gap-2">
                        <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase shrink-0">
                            {{ stepMeta[currentStep()].tag }}
                        </span>
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                    </div>
                    <h2 class="text-xl font-bold text-surface-900 dark:text-surface-0 mt-1">
                        {{ stepMeta[currentStep()].title }}
                    </h2>
                    @if (stepMeta[currentStep()].subtitle) {
                        <p class="text-base text-surface-500 dark:text-surface-400 mt-0.5">
                            {{ stepMeta[currentStep()].subtitle }}
                        </p>
                    }
                </div>

                <!-- ── Conteúdo com scroll ─────────────────────────────────── -->
                <div class="flex-1 overflow-y-auto px-6 py-5">
                    <!-- ETAPA 0: Apresentação -->
                    @if (currentStep() === 0) {
                        <div class="flex flex-col gap-5">
                            <div
                                class="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20
                                    border border-primary-200 dark:border-primary-800"
                            >
                                <p class="text-base text-primary-900 dark:text-primary-200 leading-relaxed">
                                    Você concluiu a utilização da ferramenta. Agora gostaríamos de conhecer sua
                                    percepção sobre a experiência de uso. Não existem respostas certas ou erradas;
                                    responda de acordo com sua opinião.
                                </p>
                            </div>
                            <div
                                class="flex items-center gap-3 p-4 rounded-xl
                                    bg-surface-50 dark:bg-surface-800
                                    border border-surface-200 dark:border-surface-700"
                            >
                                <span class="text-2xl">⏱</span>
                                <div>
                                    <p class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                        Tempo estimado
                                    </p>
                                    <p class="text-base text-surface-500 dark:text-surface-400">
                                        4 a 6 minutos · 6 seções
                                    </p>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                @for (s of stepMeta.slice(1); track s.tag) {
                                    <div
                                        class="flex flex-col items-center gap-1.5 p-3 rounded-xl
                                            bg-surface-50 dark:bg-surface-800
                                            border border-surface-200 dark:border-surface-700 text-center"
                                    >
                                        <span class="text-xl">{{ s.icon }}</span>
                                        <span class="text-base font-medium text-surface-600 dark:text-surface-400">
                                            {{ s.title }}
                                        </span>
                                    </div>
                                }
                            </div>
                        </div>
                    }

                    <!-- Legenda Likert (etapas 1–4) -->
                    @if (currentStep() >= 1 && currentStep() <= 4) {
                        <div
                            class="flex justify-between text-base text-surface-400 font-medium
                                px-1 mb-4 pb-3
                                border-b border-surface-100 dark:border-surface-800"
                        >
                            <span>1 — Discordo totalmente</span>
                            <span>5 — Concordo totalmente</span>
                        </div>
                    }

                    <!-- ETAPA 1: Facilidade de uso -->
                    @if (currentStep() === 1) {
                        <div class="flex flex-col">
                            @for (item of easeItems; track item.field; let idx = $index) {
                                <ng-container
                                    *ngTemplateOutlet="
                                        likertRow;
                                        context: {
                                            $implicit: item,
                                            idx: idx + 1,
                                            value: easeOfUse()[item.field],
                                            onSelect: setEase.bind(this)
                                        }
                                    "
                                >
                                </ng-container>
                            }
                        </div>
                    }

                    <!-- ETAPA 2: Utilidade percebida -->
                    @if (currentStep() === 2) {
                        <div class="flex flex-col">
                            @for (item of usefulnessItems; track item.field; let idx = $index) {
                                <ng-container
                                    *ngTemplateOutlet="
                                        likertRow;
                                        context: {
                                            $implicit: item,
                                            idx: idx + 6,
                                            value: usefulness()[item.field],
                                            onSelect: setUsefulness.bind(this)
                                        }
                                    "
                                >
                                </ng-container>
                            }
                        </div>
                    }

                    <!-- ETAPA 3: Aprendizado -->
                    @if (currentStep() === 3) {
                        <div class="flex flex-col">
                            @for (item of learningItems; track item.field; let idx = $index) {
                                <ng-container
                                    *ngTemplateOutlet="
                                        likertRow;
                                        context: {
                                            $implicit: item,
                                            idx: idx + 11,
                                            value: learning()[item.field],
                                            onSelect: setLearning.bind(this)
                                        }
                                    "
                                >
                                </ng-container>
                            }
                        </div>
                    }

                    <!-- ETAPA 4: Aplicação prática -->
                    @if (currentStep() === 4) {
                        <div class="flex flex-col">
                            @for (item of practicalItems; track item.field; let idx = $index) {
                                <ng-container
                                    *ngTemplateOutlet="
                                        likertRow;
                                        context: {
                                            $implicit: item,
                                            idx: idx + 15,
                                            value: practical()[item.field],
                                            onSelect: setPractical.bind(this)
                                        }
                                    "
                                >
                                </ng-container>
                            }
                        </div>
                    }

                    <!-- ETAPA 5: Avaliação geral -->
                    @if (currentStep() === 5) {
                        <div class="flex flex-col gap-6">
                            <!-- 20. Avaliação em estrelas -->
                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    20. Como você avalia sua experiência geral com a ferramenta?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex gap-3">
                                    @for (n of [1, 2, 3, 4, 5]; track n) {
                                        <button
                                            type="button"
                                            (click)="setGeneral('overallRating', n)"
                                            class="flex flex-col items-center gap-1 px-3 py-2 rounded-xl border
                                                   text-base transition-colors duration-150"
                                            [class]="
                                                general().overallRating === n
                                                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20 text-amber-600'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-400 bg-white dark:bg-surface-800 hover:border-amber-300'
                                            "
                                        >
                                            <span class="text-2xl">{{
                                                n <= (general().overallRating ?? 0) ? '⭐' : '☆'
                                            }}</span>
                                            <span class="text-base font-medium">{{ ratingLabels[n - 1] }}</span>
                                        </button>
                                    }
                                </div>
                            </div>

                            <!-- 21. Característica mais útil -->
                            <div class="flex flex-col gap-2">
                                <label class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    21. Qual característica da ferramenta foi mais útil?
                                </label>
                                <input
                                    pInputText
                                    type="text"
                                    placeholder="Ex: as sugestões de melhoria, o checklist BDD..."
                                    [ngModel]="general().mostUsefulFeature"
                                    (ngModelChange)="setGeneral('mostUsefulFeature', $event)"
                                />
                            </div>

                            <!-- 22. O que poderia ser melhorado -->
                            <div class="flex flex-col gap-2">
                                <label class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    22. O que poderia ser melhorado?
                                </label>
                                <textarea
                                    pTextarea
                                    rows="3"
                                    class="w-full resize-none"
                                    placeholder="Descreva sugestões de melhoria..."
                                    [ngModel]="general().improvements"
                                    (ngModelChange)="setGeneral('improvements', $event)"
                                >
                                </textarea>
                            </div>

                            <!-- 23. Feedback com o qual discordou -->
                            <div class="flex flex-col gap-2">
                                <label class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    23. Houve algum feedback da ferramenta com o qual você não concordou?
                                </label>
                                <textarea
                                    pTextarea
                                    rows="3"
                                    class="w-full resize-none"
                                    placeholder="Se sim, explique..."
                                    [ngModel]="general().disagreedFeedback"
                                    (ngModelChange)="setGeneral('disagreedFeedback', $event)"
                                >
                                </textarea>
                            </div>

                            <!-- 24. Atributo mais importante -->
                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    24. Após utilizar a ferramenta, qual atributo de qualidade você considera mais
                                    importante?
                                </p>
                                <div class="grid grid-cols-2 gap-2">
                                    @for (opt of qualityAttributeOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setGeneral('mostImportantAttribute', opt.value)"
                                            class="px-3 py-2.5 rounded-lg border text-base font-medium text-left
                                                   transition-colors duration-150"
                                            [class]="
                                                general().mostImportantAttribute === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>
                        </div>
                    }

                    <!-- ETAPA 6: Comparação antes × depois -->
                    @if (currentStep() === 6) {
                        <div class="flex flex-col gap-6">
                            <!-- 25. Confiança antes -->
                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    25. Antes de utilizar a ferramenta, quão confiante você se sentia para avaliar a
                                    qualidade de um requisito?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-1">
                                    <div class="flex justify-between text-base text-surface-400">
                                        <span>Nada confiante</span><span>Muito confiante</span>
                                    </div>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setBeforeAfter('confidenceBefore', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    beforeAfter().confidenceBefore === n
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800 hover:border-primary-300'
                                                "
                                            >
                                                {{ n }}
                                            </button>
                                        }
                                    </div>
                                </div>
                            </div>

                            <!-- 26. Confiança depois -->
                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    26. Agora, após utilizar a ferramenta, quão confiante você se sente?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-1">
                                    <div class="flex justify-between text-base text-surface-400">
                                        <span>Nada confiante</span><span>Muito confiante</span>
                                    </div>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setBeforeAfter('confidenceAfter', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    beforeAfter().confidenceAfter === n
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800 hover:border-primary-300'
                                                "
                                            >
                                                {{ n }}
                                            </button>
                                        }
                                    </div>
                                </div>
                            </div>

                            <!-- Indicador visual antes x depois -->
                            @if (beforeAfter().confidenceBefore !== null && beforeAfter().confidenceAfter !== null) {
                                <div
                                    class="flex items-center gap-4 p-4 rounded-xl
                                        bg-surface-50 dark:bg-surface-800
                                        border border-surface-200 dark:border-surface-700"
                                >
                                    <div class="flex flex-col items-center gap-1">
                                        <span class="text-base text-surface-400 uppercase tracking-wider">Antes</span>
                                        <span
                                            class="text-3xl font-black"
                                            [class]="confidenceDelta() >= 0 ? 'text-emerald-500' : 'text-rose-500'"
                                        >
                                            {{ beforeAfter().confidenceBefore }}
                                        </span>
                                    </div>
                                    <div class="flex-1 flex flex-col items-center gap-1">
                                        <span class="text-2xl">{{ confidenceDelta() >= 0 ? '📈' : '📉' }}</span>
                                        <span
                                            class="text-base font-bold"
                                            [class]="
                                                confidenceDelta() >= 0
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-rose-600 dark:text-rose-400'
                                            "
                                        >
                                            {{ confidenceDelta() >= 0 ? '+' : '' }}{{ confidenceDelta() }} pontos
                                        </span>
                                    </div>
                                    <div class="flex flex-col items-center gap-1">
                                        <span class="text-base text-surface-400 uppercase tracking-wider">Depois</span>
                                        <span
                                            class="text-3xl font-black"
                                            [class]="confidenceDelta() >= 0 ? 'text-emerald-500' : 'text-rose-500'"
                                        >
                                            {{ beforeAfter().confidenceAfter }}
                                        </span>
                                    </div>
                                </div>
                            }

                            <!-- 27. Refletiu sobre novos aspectos -->
                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    27. Em comparação com sua forma habitual de revisar requisitos, a ferramenta fez
                                    você refletir sobre aspectos que normalmente não avaliava?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex gap-2">
                                    @for (opt of comparisonOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setBeforeAfter('reflectedOnNewAspects', opt.value)"
                                            class="flex-1 py-2.5 rounded-lg border text-base font-medium transition-colors duration-150"
                                            [class]="
                                                beforeAfter().reflectedOnNewAspects === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <!-- 28. Continuará usando os critérios -->
                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    28. Você acredita que continuará utilizando esses critérios de qualidade mesmo sem a
                                    ferramenta?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-1">
                                    <div class="flex justify-between text-base text-surface-400">
                                        <span>Discordo totalmente</span><span>Concordo totalmente</span>
                                    </div>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setBeforeAfter('willUseWithoutTool', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    beforeAfter().willUseWithoutTool === n
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800 hover:border-primary-300'
                                                "
                                            >
                                                {{ n }}
                                            </button>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    }
                </div>

                <!-- ── Rodapé ──────────────────────────────────────────────── -->
                <div
                    class="shrink-0 px-6 py-4
                        border-t border-surface-200 dark:border-surface-700
                        flex items-center justify-between gap-4"
                >
                    <button
                        pButton
                        type="button"
                        [label]="currentStep() === 0 ? 'Responder depois' : 'Voltar'"
                        [icon]="currentStep() === 0 ? 'pi pi-times' : 'pi pi-arrow-left'"
                        severity="secondary"
                        [text]="true"
                        (click)="currentStep() === 0 ? skip() : prev()"
                    ></button>

                    <div class="flex items-center gap-3">
                        @if (!canAdvance()) {
                            <span class="text-base text-surface-400 hidden sm:block">
                                Preencha os campos obrigatórios
                            </span>
                        }
                        <button
                            pButton
                            type="button"
                            [label]="currentStep() === totalSteps - 1 ? 'Concluir' : 'Próximo'"
                            [icon]="currentStep() === totalSteps - 1 ? 'pi pi-check' : 'pi pi-arrow-right'"
                            iconPos="right"
                            [disabled]="!canAdvance()"
                            (click)="currentStep() === totalSteps - 1 ? finish() : next()"
                        ></button>
                    </div>
                </div>

                <!-- Template reutilizável: linha Likert -->
                <ng-template #likertRow let-item let-idx="idx" let-value="value" let-onSelect="onSelect">
                    <div class="py-4 border-b border-surface-100 dark:border-surface-800 last:border-0">
                        <p class="text-base text-surface-800 dark:text-surface-200 leading-relaxed mb-3">
                            <span class="font-mono text-surface-400 mr-1.5">{{ idx }}.</span>
                            {{ item.label }}
                            <span class="text-rose-500 ml-0.5">*</span>
                        </p>
                        <div class="flex gap-2">
                            @for (n of [1, 2, 3, 4, 5]; track n) {
                                <button
                                    type="button"
                                    (click)="onSelect(item.field, n)"
                                    class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                    [class]="
                                        value === n
                                            ? 'border-primary-500 bg-primary-500 text-white'
                                            : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800 hover:border-primary-300'
                                    "
                                >
                                    {{ n }}
                                </button>
                            }
                        </div>
                    </div>
                </ng-template>
            </div>
        </div>
    `
})
export class PostUsageComponent {
    readonly completed = output<void>();
    private readonly session = inject(SessionService);

    // ── Etapas ────────────────────────────────────────────────────────

    readonly totalSteps = 7;
    readonly currentStep = signal(0);
    readonly progressPercent = computed(() => Math.round((this.currentStep() / (this.totalSteps - 1)) * 100));

    readonly stepMeta = [
        {
            tag: 'Bem-vindo',
            title: 'Questionário pós-uso',
            subtitle: 'Sua opinião é muito importante para a pesquisa.',
            icon: '🎓'
        },
        {
            tag: 'Seção 1',
            title: 'Facilidade de uso',
            subtitle: '5 afirmações sobre sua experiência de uso.',
            icon: '🖥️'
        },
        {
            tag: 'Seção 2',
            title: 'Utilidade percebida',
            subtitle: '5 afirmações sobre o valor da ferramenta.',
            icon: '💡'
        },
        { tag: 'Seção 3', title: 'Aprendizado', subtitle: '4 afirmações sobre o que você aprendeu.', icon: '📚' },
        { tag: 'Seção 4', title: 'Aplicação prática', subtitle: '5 afirmações sobre uso no dia a dia.', icon: '🔧' },
        { tag: 'Seção 5', title: 'Avaliação geral', subtitle: 'Sua avaliação geral da ferramenta.', icon: '⭐' },
        {
            tag: 'Seção 6',
            title: 'Antes × Depois',
            subtitle: 'Compare sua confiança antes e depois de usar a ferramenta.',
            icon: '📊'
        }
    ];

    // ── Estado como signals ───────────────────────────────────────────

    readonly easeOfUse = signal<EaseOfUseSection>(defaultEase());
    readonly usefulness = signal<PerceivedUsefulnessSection>(defaultUsefulness());
    readonly learning = signal<LearningSection>(defaultLearning());
    readonly practical = signal<PracticalApplicationSection>(defaultPractical());
    readonly general = signal<GeneralEvaluationSection>(defaultGeneral());
    readonly beforeAfter = signal<BeforeAfterSection>(defaultBefore());

    // ── Setters ───────────────────────────────────────────────────────

    setEase<K extends keyof EaseOfUseSection>(field: K, v: EaseOfUseSection[K]): void {
        this.easeOfUse.update((s) => ({ ...s, [field]: v }));
    }
    setUsefulness<K extends keyof PerceivedUsefulnessSection>(field: K, v: PerceivedUsefulnessSection[K]): void {
        this.usefulness.update((s) => ({ ...s, [field]: v }));
    }
    setLearning<K extends keyof LearningSection>(field: K, v: LearningSection[K]): void {
        this.learning.update((s) => ({ ...s, [field]: v }));
    }
    setPractical<K extends keyof PracticalApplicationSection>(field: K, v: PracticalApplicationSection[K]): void {
        this.practical.update((s) => ({ ...s, [field]: v }));
    }
    setGeneral<K extends keyof GeneralEvaluationSection>(field: K, v: GeneralEvaluationSection[K]): void {
        this.general.update((s) => ({ ...s, [field]: v }));
    }
    setBeforeAfter<K extends keyof BeforeAfterSection>(field: K, v: BeforeAfterSection[K]): void {
        this.beforeAfter.update((s) => ({ ...s, [field]: v }));
    }

    // ── Computed ──────────────────────────────────────────────────────

    confidenceDelta = computed(() => {
        const b = this.beforeAfter();
        if (b.confidenceBefore === null || b.confidenceAfter === null) return 0;
        return b.confidenceAfter - b.confidenceBefore;
    });

    // ── Validação por etapa ───────────────────────────────────────────

    canAdvance = computed((): boolean => {
        switch (this.currentStep()) {
            case 0:
                return true;
            case 1: {
                const e = this.easeOfUse();
                return Object.values(e).every((v) => v !== null);
            }
            case 2: {
                const u = this.usefulness();
                return Object.values(u).every((v) => v !== null);
            }
            case 3: {
                const l = this.learning();
                return Object.values(l).every((v) => v !== null);
            }
            case 4: {
                const p = this.practical();
                return Object.values(p).every((v) => v !== null);
            }
            case 5: {
                return this.general().overallRating !== null;
            }
            case 6: {
                const b = this.beforeAfter();
                return !!(
                    b.confidenceBefore !== null &&
                    b.confidenceAfter !== null &&
                    b.reflectedOnNewAspects !== null &&
                    b.willUseWithoutTool !== null
                );
            }
            default:
                return false;
        }
    });

    // ── Navegação ─────────────────────────────────────────────────────

    next(): void {
        this.currentStep.update((s) => s + 1);
    }
    prev(): void {
        this.currentStep.update((s) => s - 1);
    }

    skip(): void {
        this.session.markPostUsageDone();
        this.completed.emit();
    }

    finish(): void {
        const data: PostUsageData = {
            easeOfUse: this.easeOfUse(),
            perceivedUsefulness: this.usefulness(),
            learning: this.learning(),
            practicalApplication: this.practical(),
            generalEvaluation: this.general(),
            beforeAfter: this.beforeAfter(),
            completedAt: new Date().toISOString()
        };
        this.session.markPostUsageDone(data);
        this.completed.emit();
    }

    // ── Opções ────────────────────────────────────────────────────────

    readonly ratingLabels = ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Excelente'];

    readonly easeItems: LikertItem<EaseOfUseSection>[] = [
        { label: 'A interface da ferramenta foi fácil de compreender.', field: 'interfaceEasy' },
        { label: 'Foi fácil entender como utilizar a ferramenta.', field: 'easyToUse' },
        { label: 'As informações apresentadas foram organizadas de forma clara.', field: 'clearlyOrganized' },
        { label: 'O feedback fornecido pela ferramenta foi fácil de interpretar.', field: 'feedbackEasyToRead' },
        { label: 'Consegui concluir a avaliação dos requisitos sem dificuldades.', field: 'completedWithoutIssue' }
    ];

    readonly usefulnessItems: LikertItem<PerceivedUsefulnessSection>[] = [
        {
            label: 'A ferramenta me ajudou a identificar problemas que eu não havia percebido.',
            field: 'foundNewProblems'
        },
        { label: 'As sugestões fornecidas pela ferramenta foram úteis.', field: 'suggestionsUseful' },
        { label: 'O feedback apresentado foi relevante para melhorar os requisitos.', field: 'feedbackRelevant' },
        { label: 'A ferramenta contribuiu para tornar minha análise mais criteriosa.', field: 'moreRigorousAnalysis' },
        { label: 'A ferramenta aumentou minha confiança para avaliar requisitos.', field: 'increasedConfidence' }
    ];

    readonly learningItems: LikertItem<LearningSection>[] = [
        {
            label: 'Após utilizar a ferramenta, sinto que compreendo melhor os atributos de qualidade dos requisitos.',
            field: 'betterUnderstandQuality'
        },
        {
            label: 'A ferramenta me ajudou a entender melhor como escrever requisitos de qualidade.',
            field: 'helpsWriteBetter'
        },
        {
            label: 'Após utilizar a ferramenta, acredito que conseguirei produzir requisitos melhores.',
            field: 'willProduceBetter'
        },
        {
            label: 'A ferramenta possui potencial para apoiar profissionais com pouca experiência em Engenharia de Requisitos.',
            field: 'helpsJuniors'
        }
    ];

    readonly practicalItems: LikertItem<PracticalApplicationSection>[] = [
        { label: 'Eu utilizaria essa ferramenta no meu trabalho.', field: 'wouldUseAtWork' },
        { label: 'Recomendaria essa ferramenta para outros membros da minha equipe.', field: 'wouldRecommend' },
        {
            label: 'Acredito que essa ferramenta pode reduzir problemas relacionados à qualidade dos requisitos.',
            field: 'reducesQualityProblems'
        },
        {
            label: 'A ferramenta pode melhorar a comunicação entre negócio, desenvolvimento e testes.',
            field: 'improvesCommunication'
        },
        {
            label: 'Acredito que a ferramenta pode reduzir retrabalho causado por requisitos mal escritos.',
            field: 'reducesRework'
        }
    ];

    readonly qualityAttributeOptions: SelectOption<QualityAttribute>[] = [
        { label: 'Clareza', value: 'clarity' },
        { label: 'Completude', value: 'completeness' },
        { label: 'Verificabilidade', value: 'verifiability' },
        { label: 'Não ambiguidade', value: 'non_ambiguity' },
        { label: 'Consistência', value: 'consistency' },
        { label: 'Viabilidade', value: 'feasibility' },
        { label: 'Outro', value: 'other' }
    ];

    readonly comparisonOptions: SelectOption<ComparisonAnswer>[] = [
        { label: 'Sim', value: 'yes' },
        { label: 'Não', value: 'no' },
        { label: 'Parcialmente', value: 'partially' }
    ];
}
