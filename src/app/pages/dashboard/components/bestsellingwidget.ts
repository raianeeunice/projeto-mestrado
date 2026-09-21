import { ScoreItems } from '@/app/models/score-items.model';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-best-selling-widget',
    standalone: true,
    imports: [CommonModule, ProgressBarModule, TagModule],
    template: `
        <div class="card h-full flex flex-col">
            <div class="flex items-center justify-between mb-6 shrink-0">
                <div>
                    <span
                        class="text-surface-500 dark:text-surface-400 font-medium block mb-1 text-base uppercase tracking-wider"
                    >
                        Radar {{ title }}
                    </span>
                    <span class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                        {{ overallScore() }}%
                        <span
                            class="text-base font-normal ml-1"
                            [class]="
                                overallScore() >= 80
                                    ? 'text-green-500'
                                    : overallScore() >= 70
                                      ? 'text-orange-400'
                                      : 'text-red-500'
                            "
                        >
                            score geral
                        </span>
                    </span>
                </div>

                @if (criticalCount() > 0) {
                    <span
                        class="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 text-base font-semibold px-3 py-1.5 rounded-full flex items-center gap-1"
                    >
                        <i class="pi pi-exclamation-triangle text-base"></i>
                        {{ criticalCount() }} crítico{{ criticalCount() > 1 ? 's' : '' }}
                    </span>
                }
            </div>

            @if (score.length > 0) {
                <div class="flex flex-col gap-4 h-full">
                    @for (item of score; track item.title) {
                        <div
                            [class]="
                                item.value < 70
                                    ? 'bg-rose-50/80 dark:bg-rose-500/10 border-l-2 border-rose-300 dark:border-rose-500/40 -mx-2 pl-3 pr-2 py-1.5 rounded-r-lg'
                                    : ''
                            "
                        >
                            <div class="flex justify-between items-center mb-1.5">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="w-2 h-2 rounded-full flex-shrink-0"
                                        [style.background-color]="progressColorMap[item.color]"
                                    ></span>
                                    <div>
                                        <span
                                            class="font-medium text-surface-800 dark:text-surface-100 text-base leading-none block"
                                        >
                                            {{ item.title }}
                                        </span>
                                        <span class="text-surface-400 text-base">{{ item.subtitle }}</span>
                                    </div>

                                    @if (item.value < 70) {
                                        <i
                                            class="pi pi-exclamation-circle text-rose-400 dark:text-rose-400 text-base"
                                            title="Critério abaixo do limite"
                                        ></i>
                                    }
                                </div>

                                <div class="flex items-center gap-2 flex-shrink-0">
                                    @if (item.trend !== undefined) {
                                        <span
                                            class="text-base font-medium flex items-center gap-0.5"
                                            [class]="
                                                item.trend > 0
                                                    ? 'text-green-500'
                                                    : item.trend < 0
                                                      ? 'text-red-500'
                                                      : 'text-surface-400'
                                            "
                                        >
                                            <i
                                                [class]="
                                                    item.trend > 0
                                                        ? 'pi pi-arrow-up'
                                                        : item.trend < 0
                                                          ? 'pi pi-arrow-down'
                                                          : 'pi pi-minus'
                                                "
                                                class="text-base"
                                            ></i>
                                            @if (item.trend !== 0) {
                                                {{ item.trend > 0 ? '+' : '' }}{{ item.trend }}%
                                            }
                                        </span>
                                    }

                                    <span
                                        class="text-base font-bold min-w-[2.5rem] text-right"
                                        [style.color]="valueColorMap[item.color]"
                                    >
                                        {{ item.value }}%
                                    </span>
                                </div>
                            </div>

                            <div class="relative h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                                <div
                                    class="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                                    [style.width.%]="item.value"
                                    [style.background-color]="progressColorMap[item.color]"
                                ></div>
                            </div>
                        </div>
                    }
                </div>
            } @else {
                <div class="flex-1 flex items-center justify-center py-10 text-center">
                    <p class="text-base text-surface-400 dark:text-surface-500 max-w-xs">
                        Nenhuma história salva tem esse tipo de análise ainda.
                    </p>
                </div>
            }
        </div>
    `
})
export class BestSellingWidget {
    @Input() title = '';
    @Input() score: ScoreItems[] = [];

    @Input() overallScoreOverride?: number;

    readonly progressColorMap: Record<string, string> = {
        green: '#81e3a5',
        blue: '#adcbfa',
        orange: '#f7ae7a',
        purple: '#c593f5',
        red: '#fa8888',
        cyan: '#7ee4f6',
        teal: '#6ae9da',
        pink: '#f489be'
    };

    readonly valueColorMap: Record<string, string> = {
        green: '#22c55e',
        blue: '#3b82f6',
        orange: '#f97316',
        purple: '#a855f7',
        red: '#ef4444',
        cyan: '#06b6d4',
        teal: '#14b8a6',
        pink: '#ec4899'
    };

    overallScore(): number {
        if (this.overallScoreOverride !== undefined) return this.overallScoreOverride;
        return this.score.length ? Math.round(this.score.reduce((a, b) => a + b.value, 0) / this.score.length) : 0;
    }

    criticalCount(): number {
        return this.score.filter((i) => i.value < 70).length;
    }
}
