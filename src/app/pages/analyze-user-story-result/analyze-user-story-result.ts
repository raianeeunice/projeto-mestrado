import {
    AcceptanceCriterionAttribute,
    AnalysisResult,
    INVEST_LABELS,
    INVEST_ORDER,
    INVEST_SUBTITLES,
    InvestCriterionKey,
    InvestCriterionResult,
    InvestCriterionStatus,
    OverallQuality
} from '@/app/models/analysis.model';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { AnalysisStateService } from '../service/analysis-state.service';
import { LgpdConsentService } from '../service/lgpd-consent.service';

function scoreClasses(score: number): { bar: string; text: string } {
    if (score >= 85) return { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' };
    if (score >= 70) return { bar: 'bg-sky-500', text: 'text-sky-600    dark:text-sky-400' };
    if (score >= 55) return { bar: 'bg-amber-400', text: 'text-amber-600  dark:text-amber-400' };
    return { bar: 'bg-rose-500', text: 'text-rose-600   dark:text-rose-400' };
}

const QUALITY_META: Record<
    OverallQuality & string,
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

const DEFAULT_QUALITY_META = QUALITY_META['fair'];

const STATUS_META: Record<
    InvestCriterionStatus & string,
    { label: string; icon: string; bgClass: string; textClass: string }
> = {
    pass: {
        label: 'Aprovado',
        icon: 'pi pi-check-circle',
        bgClass: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
        textClass: 'text-emerald-700 dark:text-emerald-300'
    },
    partial: {
        label: 'Parcial',
        icon: 'pi pi-minus-circle',
        bgClass: 'bg-amber-50  dark:bg-amber-900/20  border-amber-200  dark:border-amber-800',
        textClass: 'text-amber-700  dark:text-amber-300'
    },
    fail: {
        label: 'Reprovado',
        icon: 'pi pi-times-circle',
        bgClass: 'bg-rose-50   dark:bg-rose-900/20   border-rose-200   dark:border-rose-800',
        textClass: 'text-rose-700   dark:text-rose-300'
    }
};

const DEFAULT_STATUS_META = STATUS_META['partial'];

function checklistMeta(evaluation: string): { icon: string; bgClass: string } {
    const v = evaluation?.toLowerCase() ?? '';
    if (v.includes('partial')) {
        return { icon: '⚠️', bgClass: 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800' };
    }
    if (['fail', 'no', 'false'].some((t) => v.includes(t))) {
        return { icon: '❌', bgClass: 'bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-800' };
    }
    if (['met', 'pass', 'yes', 'true'].some((t) => v.includes(t))) {
        return {
            icon: '✅',
            bgClass: 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800'
        };
    }
    return { icon: '○', bgClass: 'bg-surface-50 dark:bg-surface-900 border-surface-200 dark:border-surface-700' };
}

@Component({
    selector: 'app-analysis-result',
    standalone: true,
    imports: [ButtonModule, TooltipModule, RouterModule, DatePipe],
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
                            {{ result()!.metadata.createdAt | date: 'dd/MM/yyyy HH:mm' }}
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

                @if (strengths().length > 0 && problems().length > 0) {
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
                                @for (s of strengths(); track s) {
                                    <li
                                        class="flex items-start gap-2 text-base
                                       text-surface-700 dark:text-surface-300 leading-relaxed"
                                    >
                                        <span class="text-emerald-500 shrink-0 mt-0.5 font-bold">›</span>
                                        {{ s }}
                                    </li>
                                } @empty {
                                    <li class="text-base text-surface-400 dark:text-surface-500 italic">
                                        Nenhum ponto forte destacado.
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
                                @for (p of problems(); track p) {
                                    <li
                                        class="flex items-start gap-2 text-base
                                       text-surface-700 dark:text-surface-300 leading-relaxed"
                                    >
                                        <span class="text-rose-500 shrink-0 mt-0.5 font-bold">›</span>
                                        {{ p }}
                                    </li>
                                } @empty {
                                    <li class="text-base text-surface-400 dark:text-surface-500 italic">
                                        Nenhum problema identificado.
                                    </li>
                                }
                            </ul>
                        </div>
                    </div>
                }

                <div class="flex flex-col gap-6">
                    <div class="card flex flex-col gap-5">
                        <div class="flex items-center gap-2">
                            <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">01</span>
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                Análise INVEST
                            </span>
                            <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                            <span class="text-base font-bold" [class]="investAvgClasses().text">
                                {{ result()!.summary.investScore }}% média
                            </span>
                        </div>

                        <div class="h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden -mt-2">
                            <div
                                class="h-full rounded-full transition-all duration-700"
                                [class]="investAvgClasses().bar"
                                [style.width.%]="result()!.summary.investScore"
                            ></div>
                        </div>

                        <div class="flex flex-col gap-3">
                            @for (key of investOrder; track key) {
                                @let criterion = investCriterion(key);
                                @let meta = getStatusMeta(criterion.status);
                                @let pct = toPercent(criterion.score);
                                @let sc = scoreClasses(pct);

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
                                            {{ criterion.score }}/5
                                        </span>
                                    </div>

                                    <div
                                        class="mx-4 mb-3 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden"
                                    >
                                        <div class="h-full rounded-full" [class]="sc.bar" [style.width.%]="pct"></div>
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

                    @if (result()!.acceptanceCriteriaAnalysis && result()!.acceptanceCriteriaAnalysis!.length > 0) {
                        <div class="card flex flex-col gap-5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">02</span>
                                <span class="text-base font-semibold text-surface-900 dark:text-surface-0">
                                    Análise dos Critérios de Aceite (BDD)
                                </span>
                                <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                                <span
                                    class="text-base font-bold"
                                    [class]="scoreClasses(result()!.summary.acceptanceCriteriaScore).text"
                                >
                                    {{ result()!.summary.acceptanceCriteriaScore }}% média
                                </span>
                            </div>

                            <div class="flex flex-col gap-4">
                                @for (
                                    ca of result()!.acceptanceCriteriaAnalysis!;
                                    track ca.criterionId;
                                    let i = $index
                                ) {
                                    @let caQuality = qualityMetaFor(ca.overallQuality);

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
                                                class="text-base font-bold"
                                                [class]="scoreClasses(ca.overallScore).text"
                                            >
                                                {{ ca.overallScore }}%
                                            </span>
                                            <span
                                                class="text-base font-medium px-2 py-0.5 rounded-full border"
                                                [class]="
                                                    caQuality.bgClass +
                                                    ' ' +
                                                    caQuality.textClass +
                                                    ' ' +
                                                    caQuality.borderClass
                                                "
                                            >
                                                {{ caQuality.icon }} {{ caQuality.label }}
                                            </span>
                                        </div>

                                        @if (attributeEntries(ca.attributes).length > 0) {
                                            <div
                                                class="px-4 py-3 flex flex-col gap-2
                                                border-b border-surface-200 dark:border-surface-700"
                                            >
                                                <p
                                                    class="text-base font-semibold uppercase tracking-wider
                                                   text-surface-400 dark:text-surface-500 mb-1"
                                                >
                                                    Atributos BDD
                                                </p>
                                                @for (entry of attributeEntries(ca.attributes); track entry[0]) {
                                                    @let attrMeta = getStatusMeta(entry[1].status);
                                                    @let attrPct = toPercent(entry[1].score);
                                                    @let attrSc = scoreClasses(attrPct);
                                                    <div class="flex items-start gap-3">
                                                        <i
                                                            class="text-base mt-0.5 shrink-0"
                                                            [class]="attrMeta.icon + ' ' + attrMeta.textClass"
                                                        ></i>
                                                        <div class="flex-1 min-w-0">
                                                            <div class="flex items-center gap-2 mb-0.5">
                                                                <span
                                                                    class="text-base font-semibold capitalize
                                                                     text-surface-800 dark:text-surface-200"
                                                                >
                                                                    {{ entry[0] }}
                                                                </span>
                                                                <span class="text-base font-bold" [class]="attrSc.text">
                                                                    {{ entry[1].score }}/5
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
                                                    @for (item of ca.checklist; track item.question) {
                                                        @let evalMeta = checklistMeta(item.evaluation);
                                                        <div
                                                            class="flex items-start gap-3 p-3 rounded-lg border"
                                                            [class]="evalMeta.bgClass"
                                                        >
                                                            <span class="shrink-0 mt-0.5 text-base">
                                                                {{ evalMeta.icon }}
                                                            </span>
                                                            <div class="flex-1 min-w-0 flex flex-col gap-1">
                                                                <div class="flex items-start gap-2 flex-wrap">
                                                                    <p
                                                                        class="text-base text-surface-800 dark:text-surface-200 leading-relaxed flex-1"
                                                                    >
                                                                        {{ item.question }}
                                                                    </p>
                                                                    <div
                                                                        class="flex items-center gap-1.5 shrink-0 flex-wrap"
                                                                    >
                                                                        <span
                                                                            class="text-base px-1.5 py-0.5 rounded font-medium
                                                                                 bg-surface-200 dark:bg-surface-700
                                                                                 text-surface-600 dark:text-surface-400"
                                                                        >
                                                                            {{ item.scope }}
                                                                        </span>
                                                                        <span
                                                                            class="text-base px-1.5 py-0.5 rounded font-medium capitalize
                                                                                 bg-surface-100 dark:bg-surface-800
                                                                                 text-surface-500 dark:text-surface-500"
                                                                        >
                                                                            {{ item.attribute }}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                @if (item.reason) {
                                                                    <p
                                                                        class="text-base text-surface-500 dark:text-surface-400 leading-relaxed italic"
                                                                    >
                                                                        {{ item.reason }}
                                                                    </p>
                                                                }
                                                            </div>
                                                        </div>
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

                    @if (result()!.rewrite) {
                        <div class="card flex flex-col gap-5">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-base text-primary-500 tracking-[0.18em] uppercase">03</span>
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
                                    {{ result()!.rewrite!.narrative }}
                                </p>
                            </div>

                            @if (result()!.rewrite!.acceptanceCriteria.length > 0) {
                                <div class="flex flex-col gap-2">
                                    <p class="text-base font-semibold text-surface-700 dark:text-surface-300">
                                        Critérios de aceite sugeridos
                                    </p>
                                    @for (ac of result()!.rewrite!.acceptanceCriteria; track ac.id; let i = $index) {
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
                                            <div class="flex-1 min-w-0">
                                                <p
                                                    class="text-base font-semibold text-surface-800 dark:text-surface-200"
                                                >
                                                    {{ ac.title }}
                                                </p>
                                                <p
                                                    class="text-base text-surface-600 dark:text-surface-400 leading-relaxed"
                                                >
                                                    {{ ac.text }}
                                                </p>
                                            </div>
                                        </div>
                                    }
                                </div>
                            }

                            @if (result()!.rewrite!.changes.length > 0) {
                                <div class="flex flex-col gap-2">
                                    <p class="text-base font-semibold text-surface-700 dark:text-surface-300">
                                        O que mudou
                                    </p>
                                    @for (c of result()!.rewrite!.changes; track c.field + c.type) {
                                        <div class="flex items-start gap-2">
                                            <span class="text-base shrink-0">🔧</span>
                                            <div
                                                class="text-base text-surface-600 dark:text-surface-400 leading-relaxed"
                                            >
                                                <p>
                                                    <strong>{{ c.field }}</strong> ({{ c.type }}): {{ c.reason }}
                                                </p>
                                                @if (c.before !== c.after) {
                                                    <p class="text-surface-400 dark:text-surface-500 italic mt-0.5">
                                                        "{{ c.before }}" → "{{ c.after }}"
                                                    </p>
                                                }
                                            </div>
                                        </div>
                                    }
                                </div>
                            }
                        </div>
                    }

                    <div class="flex flex-wrap gap-4 px-1 pb-4">
                        @if (result()!.requestId) {
                            <div class="flex items-center gap-1.5">
                                <i class="text-base text-surface-400 pi pi-hashtag"></i>
                                <span class="text-base text-surface-400 dark:text-surface-500">Request:</span>
                                <span class="text-base font-medium text-surface-600 dark:text-surface-400 font-mono">
                                    {{ result()!.requestId }}
                                </span>
                            </div>
                        }
                        @if (result()!.metadata.provider) {
                            <div class="flex items-center gap-1.5">
                                <i class="text-base text-surface-400 pi pi-microchip-ai"></i>
                                <span class="text-base text-surface-400 dark:text-surface-500">Modelo:</span>
                                <span class="text-base font-medium text-surface-600 dark:text-surface-400 font-mono">
                                    {{ result()!.metadata.provider }}/{{ result()!.metadata.model }}
                                </span>
                            </div>
                        }
                        @if (result()!.metadata.durationMs) {
                            <div class="flex items-center gap-1.5">
                                <i class="text-base text-surface-400 pi pi-clock"></i>
                                <span class="text-base text-surface-400 dark:text-surface-500">Duração:</span>
                                <span class="text-base font-medium text-surface-600 dark:text-surface-400 font-mono">
                                    {{ durationLabel() }}
                                </span>
                            </div>
                        }
                    </div>
                </div>
            </div>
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

    private readonly consent = inject(LgpdConsentService);

    dataAllowed = computed(() => {
        return this.consent.isGranted();
    });

    readonly scoreClasses = scoreClasses;
    readonly investOrder = INVEST_ORDER;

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
            const found = await this.state.fetchById(id);
            if (found) {
                this.result.set(found);
            }
        } catch (err) {
            console.error('[AnalysisResult] fetchById error:', err);
        }
    }

    qualityMeta = computed(() => {
        const r = this.result();
        if (!r) return DEFAULT_QUALITY_META;
        return this.qualityMetaFor(r.summary.overallQuality);
    });

    strengths = computed(() => this.result()?.summary.principalStrengths ?? []);
    problems = computed(() => this.result()?.summary.principalProblems ?? []);

    investAvgClasses = computed(() => scoreClasses(this.result()?.summary.investScore ?? 0));

    durationLabel = computed(() => {
        const ms = this.result()?.metadata.durationMs ?? 0;
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(1)}s`;
    });

    investCriterion(key: InvestCriterionKey): InvestCriterionResult {
        return this.result()!.investAnalysis[key];
    }

    getStatusMeta(status: InvestCriterionStatus) {
        return STATUS_META[status as keyof typeof STATUS_META] ?? DEFAULT_STATUS_META;
    }

    qualityMetaFor(quality: OverallQuality) {
        return QUALITY_META[quality as keyof typeof QUALITY_META] ?? DEFAULT_QUALITY_META;
    }

    attributeEntries(
        attributes: Record<string, AcceptanceCriterionAttribute>
    ): [string, AcceptanceCriterionAttribute][] {
        return Object.entries(attributes);
    }

    readonly checklistMeta = checklistMeta;

    toPercent(score: number): number {
        return score * 20;
    }

    investLabel(key: InvestCriterionKey): string {
        return INVEST_LABELS[key];
    }

    investSubtitle(key: InvestCriterionKey): string {
        return INVEST_SUBTITLES[key];
    }

    copyImprovedStory(): void {
        const rewrite = this.result()?.rewrite;
        if (!rewrite) return;

        const text = [
            rewrite.narrative,
            '',
            'Critérios de aceite:',
            ...rewrite.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac.title} — ${ac.text}`)
        ].join('\n');

        navigator.clipboard.writeText(text);
    }

    goBack(): void {
        const route = this.dataAllowed() ? '/table' : '/analyze-user-story';
        this.router.navigate([route]);
    }
}
