import {
    BaselineIssue,
    BaselineSection,
    ExpectationSection,
    Experience,
    ExperienceSection,
    Frequency,
    IaUsage,
    Methodology,
    OnboardingData,
    PerceptionSection,
    ProfileSection,
    RequirementDifficulty,
    Role
} from '@/app/models/onboarding.model';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { OnboardingService } from '../service/onboarding.service';

interface Option<T> {
    label: string;
    value: T;
}

@Component({
    selector: 'app-onboarding',
    standalone: true,
    imports: [FormsModule, ButtonModule, TextareaModule, InputTextModule],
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
                <!-- Cabeçalho -->
                <div
                    class="shrink-0 px-6 pt-6 pb-4
                            border-b border-surface-200 dark:border-surface-700"
                >
                    <div class="flex items-center gap-3 mb-4">
                        <div class="flex-1 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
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

                <!-- Conteúdo com scroll -->
                <div class="flex-1 overflow-y-auto px-6 py-5">
                    <!-- ETAPA 0: Apresentação -->
                    @if (currentStep() === 0) {
                        <div class="flex flex-col gap-5">
                            <div
                                class="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20
                                        border border-primary-200 dark:border-primary-800"
                            >
                                <p class="text-base text-primary-900 dark:text-primary-200 leading-relaxed">
                                    Este questionário faz parte de uma pesquisa de mestrado da
                                    <strong>Universidade Federal de Sergipe (UFS)</strong>. O objetivo é compreender o
                                    perfil dos participantes, sua experiência com requisitos de software e sua percepção
                                    sobre o processo atual de escrita e revisão de requisitos.
                                </p>
                                <p class="text-base text-primary-900 dark:text-primary-200 leading-relaxed mt-2">
                                    Não existem respostas certas ou erradas. As respostas serão utilizadas apenas para
                                    fins de pesquisa.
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
                                        3 a 5 minutos · 4 seções + avaliação prática
                                    </p>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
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

                    <!-- ETAPA 1: Perfil -->
                    @if (currentStep() === 1) {
                        <div class="flex flex-col gap-6">
                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    1. Qual é seu papel principal na equipe?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="grid grid-cols-2 gap-2">
                                    @for (opt of roleOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setProfile('role', opt.value)"
                                            class="px-3 py-2.5 rounded-lg border text-base font-medium text-left transition-colors duration-150"
                                            [class]="
                                                profile().role === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    2. Há quanto tempo você trabalha com desenvolvimento de software?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-2">
                                    @for (opt of experienceOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setProfile('experience', opt.value)"
                                            class="px-4 py-2.5 rounded-lg border text-base font-medium text-left transition-colors duration-150"
                                            [class]="
                                                profile().experience === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    3. Com que frequência você participa da escrita ou revisão de requisitos?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-2">
                                    @for (opt of frequencyOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setProfile('frequency', opt.value)"
                                            class="px-4 py-2.5 rounded-lg border text-base font-medium text-left transition-colors duration-150"
                                            [class]="
                                                profile().frequency === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    4. Sua equipe utiliza principalmente:
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-2">
                                    @for (opt of methodologyOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setProfile('methodology', opt.value)"
                                            class="px-4 py-2.5 rounded-lg border text-base font-medium text-left transition-colors duration-150"
                                            [class]="
                                                profile().methodology === opt.value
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

                    <!-- ETAPA 2: Experiência -->
                    @if (currentStep() === 2) {
                        <div class="flex flex-col gap-6">
                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    5. Como você avaliaria seu conhecimento sobre escrita de requisitos?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-1">
                                    <div class="flex justify-between text-base text-surface-400">
                                        <span>Muito baixo</span><span>Muito alto</span>
                                    </div>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setExperience('knowledgeLevel', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    experience().knowledgeLevel === n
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

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    6. Você já recebeu treinamento em Engenharia de Requisitos?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex gap-2">
                                    @for (opt of yesNoOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setExperience('hasTraining', opt.value)"
                                            class="flex-1 py-2.5 rounded-lg border text-base font-medium transition-colors duration-150"
                                            [class]="
                                                experience().hasTraining === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    7. Você já utilizou IA para auxiliar na escrita ou revisão de requisitos?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-2">
                                    @for (opt of iaUsageOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setExperience('iaUsage', opt.value)"
                                            class="px-4 py-2.5 rounded-lg border text-base font-medium text-left transition-colors duration-150"
                                            [class]="
                                                experience().iaUsage === opt.value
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

                    <!-- ETAPA 3: Percepção -->
                    @if (currentStep() === 3) {
                        <div class="flex flex-col gap-1">
                            <div
                                class="p-3 mb-3 rounded-lg bg-surface-50 dark:bg-surface-800
                                        border border-surface-200 dark:border-surface-700"
                            >
                                <div class="flex justify-between text-base text-surface-400 font-medium">
                                    <span>1 — Discordo totalmente</span>
                                    <span>5 — Concordo totalmente</span>
                                </div>
                            </div>
                            @for (item of perceptionItems; track item.field) {
                                <div class="py-4 border-b border-surface-100 dark:border-surface-800 last:border-0">
                                    <p class="text-base text-surface-800 dark:text-surface-200 leading-relaxed mb-3">
                                        {{ item.label }}
                                        <span class="text-rose-500 ml-0.5">*</span>
                                    </p>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setPerception(item.field, n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    perception()[item.field] === n
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-200 dark:border-surface-700 text-surface-500 bg-white dark:bg-surface-800 hover:border-primary-300'
                                                "
                                            >
                                                {{ n }}
                                            </button>
                                        }
                                    </div>
                                </div>
                            }
                        </div>
                    }

                    <!-- ETAPA 4: Expectativa -->
                    @if (currentStep() === 4) {
                        <div class="flex flex-col gap-6">
                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    14. O que você considera mais difícil ao escrever ou revisar requisitos?
                                </p>
                                <p class="text-base text-surface-400 dark:text-surface-500">Marque até três opções.</p>
                                <div class="grid grid-cols-2 gap-2">
                                    @for (opt of difficultyOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="toggleDifficulty(opt.value)"
                                            class="px-3 py-2.5 rounded-lg border text-base font-medium text-left
                                                       transition-colors duration-150 flex items-center gap-2"
                                            [class]="
                                                expectation().difficulties.includes(opt.value)
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                            [disabled]="
                                                !expectation().difficulties.includes(opt.value) &&
                                                expectation().difficulties.length >= 3
                                            "
                                        >
                                            <span
                                                class="w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center text-base"
                                                [class]="
                                                    expectation().difficulties.includes(opt.value)
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-300 dark:border-surface-600'
                                                "
                                            >
                                                @if (expectation().difficulties.includes(opt.value)) {
                                                    ✓
                                                }
                                            </span>
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>
                            <div class="flex flex-col gap-2">
                                <label
                                    for="toolExpectation"
                                    class="text-base font-semibold text-surface-800 dark:text-surface-200"
                                >
                                    15. O que você esperaria de uma ferramenta que avalia automaticamente requisitos?
                                </label>
                                <textarea
                                    pTextarea
                                    id="toolExpectation"
                                    rows="4"
                                    placeholder="Descreva suas expectativas..."
                                    [ngModel]="expectation().toolExpectation"
                                    (ngModelChange)="setExpectation('toolExpectation', $event)"
                                    class="w-full resize-none"
                                >
                                </textarea>
                            </div>
                        </div>
                    }

                    <!-- ETAPA 5: Avaliação baseline -->
                    @if (currentStep() === 5) {
                        <div class="flex flex-col gap-6">
                            <div
                                class="p-4 rounded-xl bg-surface-50 dark:bg-surface-800
                                        border border-surface-200 dark:border-surface-700"
                            >
                                <p class="text-base font-mono text-surface-400 uppercase tracking-widest mb-2">
                                    história de usuário para avaliar
                                </p>
                                <blockquote
                                    class="text-base text-surface-800 dark:text-surface-200
                                                   italic leading-relaxed border-l-2 border-primary-500 pl-4"
                                >
                                    "Como cliente, quero consultar meus pedidos para acompanhar minhas compras."
                                </blockquote>
                            </div>

                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    1. Quão boa você considera esta história?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex flex-col gap-1">
                                    <div class="flex justify-between text-base text-surface-400">
                                        <span>Muito ruim</span><span>Muito boa</span>
                                    </div>
                                    <div class="flex gap-2">
                                        @for (n of [1, 2, 3, 4, 5]; track n) {
                                            <button
                                                type="button"
                                                (click)="setBaseline('qualityRating', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    baseline().qualityRating === n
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

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    2. Você faria alguma alteração?
                                    <span class="text-rose-500 ml-0.5">*</span>
                                </p>
                                <div class="flex gap-2">
                                    @for (opt of yesNoOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="setBaseline('wouldChange', opt.value)"
                                            class="flex-1 py-2.5 rounded-lg border text-base font-medium transition-colors duration-150"
                                            [class]="
                                                baseline().wouldChange === opt.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                                @if (baseline().wouldChange === true) {
                                    <textarea
                                        pTextarea
                                        rows="3"
                                        placeholder="Descreva a alteração que faria..."
                                        [ngModel]="baseline().suggestedChange"
                                        (ngModelChange)="setBaseline('suggestedChange', $event)"
                                        class="w-full resize-none mt-2"
                                    >
                                    </textarea>
                                }
                            </div>

                            <div class="flex flex-col gap-2">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    3. Você identifica algum problema?
                                </p>
                                <p class="text-base text-surface-400">Marque os que considerar.</p>
                                <div class="grid grid-cols-2 gap-2">
                                    @for (opt of baselineIssueOptions; track opt.value) {
                                        <button
                                            type="button"
                                            (click)="toggleBaselineIssue(opt.value)"
                                            class="px-3 py-2.5 rounded-lg border text-base font-medium text-left
                                                       transition-colors duration-150 flex items-center gap-2"
                                            [class]="
                                                baseline().identifiedIssues.includes(opt.value)
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                                    : 'border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 bg-white dark:bg-surface-800 hover:border-primary-300'
                                            "
                                        >
                                            <span
                                                class="w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center text-base"
                                                [class]="
                                                    baseline().identifiedIssues.includes(opt.value)
                                                        ? 'border-primary-500 bg-primary-500 text-white'
                                                        : 'border-surface-300 dark:border-surface-600'
                                                "
                                            >
                                                @if (baseline().identifiedIssues.includes(opt.value)) {
                                                    ✓
                                                }
                                            </span>
                                            {{ opt.label }}
                                        </button>
                                    }
                                </div>
                            </div>

                            <div class="flex flex-col gap-3">
                                <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                    4. Quão confiante você está na sua avaliação?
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
                                                (click)="setBaseline('confidenceLevel', n)"
                                                class="flex-1 h-9 rounded-lg border text-base font-bold transition-colors duration-150"
                                                [class]="
                                                    baseline().confidenceLevel === n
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

                <!-- Rodapé -->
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
            </div>
        </div>
    `
})
export class OnboardingComponent {
    private readonly onboardingService = inject(OnboardingService);
    private readonly router = inject(Router);

    // ── Navegação ─────────────────────────────────────────────────────────────

    readonly totalSteps = 6;
    readonly currentStep = signal(0);
    readonly progressPercent = computed(() => Math.round((this.currentStep() / (this.totalSteps - 1)) * 100));

    readonly stepMeta = [
        { tag: 'Bem-vindo', title: 'Antes de começar', subtitle: 'Leia atentamente antes de prosseguir.', icon: '👋' },
        { tag: 'Seção 1', title: 'Perfil', subtitle: '4 perguntas sobre sua função e contexto.', icon: '👤' },
        { tag: 'Seção 2', title: 'Sua experiência', subtitle: '3 perguntas sobre seu histórico.', icon: '📚' },
        { tag: 'Seção 3', title: 'Percepção da equipe', subtitle: '6 afirmações — escala de 1 a 5.', icon: '👥' },
        {
            tag: 'Seção 4',
            title: 'Expectativas',
            subtitle: '2 perguntas sobre dificuldades e expectativas.',
            icon: '🎯'
        },
        {
            tag: 'Avaliação',
            title: 'Avaliação inicial',
            subtitle: 'Uma história de usuário para você avaliar antes de usar a ferramenta.',
            icon: '✍️'
        }
    ];

    // ── Estado como signals — única fonte de verdade reativa ─────────────────

    readonly profile = signal<ProfileSection>({
        role: null,
        experience: null,
        frequency: null,
        methodology: null
    });

    readonly experience = signal<ExperienceSection>({
        knowledgeLevel: null,
        hasTraining: null,
        iaUsage: null
    });

    readonly perception = signal<PerceptionSection>({
        requirementsClear: null,
        sufficientInfo: null,
        wellDefinedAcceptance: null,
        doubtsAriseFrequently: null,
        reworkFromRequirements: null,
        hasEfficientReviewProcess: null
    });

    readonly expectation = signal<ExpectationSection>({
        difficulties: [],
        toolExpectation: ''
    });

    readonly baseline = signal<BaselineSection>({
        qualityRating: null,
        wouldChange: null,
        suggestedChange: '',
        identifiedIssues: [],
        confidenceLevel: null
    });

    // ── Setters (produzem novo objeto para o signal detectar a mudança) ───────

    setProfile<K extends keyof ProfileSection>(key: K, value: ProfileSection[K]): void {
        this.profile.update((s) => ({ ...s, [key]: value }));
    }

    setExperience<K extends keyof ExperienceSection>(key: K, value: ExperienceSection[K]): void {
        this.experience.update((s) => ({ ...s, [key]: value }));
    }

    setPerception(field: keyof PerceptionSection, value: number): void {
        this.perception.update((s) => ({ ...s, [field]: value }));
    }

    setExpectation<K extends keyof ExpectationSection>(key: K, value: ExpectationSection[K]): void {
        this.expectation.update((s) => ({ ...s, [key]: value }));
    }

    setBaseline<K extends keyof BaselineSection>(key: K, value: BaselineSection[K]): void {
        this.baseline.update((s) => ({ ...s, [key]: value }));
    }

    toggleDifficulty(v: RequirementDifficulty): void {
        this.expectation.update((s) => {
            const has = s.difficulties.includes(v);
            if (has) return { ...s, difficulties: s.difficulties.filter((x) => x !== v) };
            if (s.difficulties.length >= 3) return s;
            return { ...s, difficulties: [...s.difficulties, v] };
        });
    }

    toggleBaselineIssue(v: BaselineIssue): void {
        this.baseline.update((s) => {
            const has = s.identifiedIssues.includes(v);
            return {
                ...s,
                identifiedIssues: has ? s.identifiedIssues.filter((x) => x !== v) : [...s.identifiedIssues, v]
            };
        });
    }

    // ── Validação reativa por etapa ───────────────────────────────────────────

    canAdvance = computed((): boolean => {
        switch (this.currentStep()) {
            case 0:
                return true;
            case 1: {
                const p = this.profile();
                return !!(p.role && p.experience && p.frequency && p.methodology);
            }
            case 2: {
                const e = this.experience();
                return !!(e.knowledgeLevel !== null && e.hasTraining !== null && e.iaUsage);
            }
            case 3: {
                const p = this.perception();
                return this.perceptionItems.every((i) => p[i.field] !== null);
            }
            case 4:
                return true;
            case 5: {
                const b = this.baseline();
                return !!(b.qualityRating !== null && b.wouldChange !== null && b.confidenceLevel !== null);
            }
            default:
                return false;
        }
    });

    // ── Navegação ─────────────────────────────────────────────────────────────

    next(): void {
        this.currentStep.update((s) => s + 1);
    }

    prev(): void {
        this.currentStep.update((s) => s - 1);
    }

    skip(): void {
        this.onboardingService.dismissOnboarding();
    }

    finish(): void {
        const data: OnboardingData = {
            profile: this.profile(),
            experience: this.experience(),
            perception: this.perception(),
            expectation: this.expectation(),
            baseline: this.baseline(),
            completedAt: new Date().toISOString()
        };
        this.onboardingService.save(data); // persiste no Firestore
    }

    // ── Opções ────────────────────────────────────────────────────────────────

    readonly roleOptions: Option<Role>[] = [
        { label: 'Desenvolvedor(a)', value: 'developer' },
        { label: 'Product Owner', value: 'product_owner' },
        { label: 'Product Manager', value: 'product_manager' },
        { label: 'QA / Testes', value: 'qa' },
        { label: 'Scrum Master', value: 'scrum_master' },
        { label: 'Tech Lead', value: 'tech_lead' },
        { label: 'Analista de Negócios/Requisitos', value: 'analyst' },
        { label: 'Outro', value: 'other' }
    ];

    readonly experienceOptions: Option<Experience>[] = [
        { label: 'Menos de 1 ano', value: 'lt1' },
        { label: '1–3 anos', value: '1_3' },
        { label: '4–6 anos', value: '4_6' },
        { label: '7–10 anos', value: '7_10' },
        { label: 'Mais de 10 anos', value: 'gt10' }
    ];

    readonly frequencyOptions: Option<Frequency>[] = [
        { label: 'Nunca', value: 'never' },
        { label: 'Raramente', value: 'rarely' },
        { label: 'Às vezes', value: 'sometimes' },
        { label: 'Frequentemente', value: 'frequently' },
        { label: 'Sempre', value: 'always' }
    ];

    readonly methodologyOptions: Option<Methodology>[] = [
        { label: 'Histórias de Usuário', value: 'user_stories' },
        { label: 'Histórias de Usuário + BDD', value: 'user_stories_bdd' },
        { label: 'Casos de Uso', value: 'use_cases' },
        { label: 'Documentos tradicionais', value: 'traditional' },
        { label: 'Outro', value: 'other' }
    ];

    readonly yesNoOptions = [
        { label: 'Sim', value: true },
        { label: 'Não', value: false }
    ];

    readonly iaUsageOptions: Option<IaUsage>[] = [
        { label: 'Nunca', value: 'never' },
        { label: 'Algumas vezes', value: 'sometimes' },
        { label: 'Frequentemente', value: 'frequently' },
        { label: 'Sempre', value: 'always' }
    ];

    readonly perceptionItems: { label: string; field: keyof PerceptionSection }[] = [
        { label: 'Os requisitos da minha equipe normalmente são claros.', field: 'requirementsClear' },
        { label: 'Os requisitos possuem informações suficientes para implementação.', field: 'sufficientInfo' },
        { label: 'Os critérios de aceitação normalmente são bem definidos.', field: 'wellDefinedAcceptance' },
        {
            label: 'É comum surgirem dúvidas durante o desenvolvimento devido aos requisitos.',
            field: 'doubtsAriseFrequently'
        },
        { label: 'Problemas nos requisitos costumam gerar retrabalho.', field: 'reworkFromRequirements' },
        { label: 'A equipe possui um processo eficiente para revisar requisitos.', field: 'hasEfficientReviewProcess' }
    ];

    readonly difficultyOptions: Option<RequirementDifficulty>[] = [
        { label: 'Falta de clareza', value: 'ambiguity' },
        { label: 'Falta de informações', value: 'missing_info' },
        { label: 'Critérios de aceitação', value: 'acceptance_criteria' },
        { label: 'Linguagem muito técnica', value: 'too_technical' },
        { label: 'Entender a regra de negócio', value: 'business_rules' },
        { label: 'Dependências entre itens', value: 'dependencies' },
        { label: 'Estimar esforço', value: 'estimation' },
        { label: 'Outro', value: 'other' }
    ];

    readonly baselineIssueOptions: Option<BaselineIssue>[] = [
        { label: 'Informação insuficiente', value: 'insufficient_info' },
        { label: 'Critérios de aceite ausentes', value: 'missing_acceptance' },
        { label: 'Valor não está claro', value: 'unclear_value' },
        { label: 'Muito grande / ampla', value: 'too_large' },
        { label: 'Outro', value: 'other' },
        { label: 'Não identifiquei problemas', value: 'none' }
    ];
}
