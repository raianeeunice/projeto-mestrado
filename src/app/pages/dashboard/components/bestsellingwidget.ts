import { ScoreItems } from '@/app/models/score-items.model';
import { CommonModule } from '@angular/common';
import { Component, Input, computed } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-best-selling-widget',
    standalone: true,
    imports: [CommonModule, ProgressBarModule, TagModule],
    template: `
        <div class="card h-full">
            <!-- Cabeçalho com score geral -->
            <div class="flex items-center justify-between mb-6">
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
                <!-- Badge de critérios críticos -->
                @if (criticalCount() > 0) {
                    <span
                        class="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-base font-semibold px-3 py-1.5 rounded-full flex items-center gap-1"
                    >
                        <i class="pi pi-exclamation-triangle text-base"></i>
                        {{ criticalCount() }} crítico{{ criticalCount() > 1 ? 's' : '' }}
                    </span>
                }
            </div>

            <!-- Lista de itens -->
            <div class="flex flex-col gap-4">
                @for (item of score; track item.title) {
                    <div [class]="item.value < 70 ? 'bg-red-50 dark:bg-red-900/10 -mx-2 px-2 py-1 rounded-lg' : ''">
                        <div class="flex justify-between items-center mb-1.5">
                            <div class="flex items-center gap-2">
                                <!-- Ponto colorido como identidade do critério -->
                                <span
                                    class="w-2 h-2 rounded-full flex-shrink-0"
                                    [style.background-color]="colorMap[item.color]"
                                ></span>
                                <div>
                                    <span
                                        class="font-medium text-surface-800 dark:text-surface-100 text-base leading-none block"
                                    >
                                        {{ item.title }}
                                    </span>
                                    <span class="text-surface-400 text-base">{{ item.subtitle }}</span>
                                </div>
                                <!-- Alerta de crítico -->
                                @if (item.value < 70) {
                                    <i
                                        class="pi pi-exclamation-circle text-red-500 text-base"
                                        title="Critério abaixo do limite"
                                    ></i>
                                }
                            </div>

                            <div class="flex items-center gap-2 flex-shrink-0">
                                <!-- Indicador de tendência -->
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
                                <!-- Score com cor dinâmica -->
                                <span
                                    class="text-base font-bold min-w-[2.5rem] text-right"
                                    [style.color]="colorMap[item.color]"
                                >
                                    {{ item.value }}%
                                </span>
                            </div>
                        </div>

                        <!-- Barra colorida dinamicamente via style binding -->
                        <div class="relative h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                            <div
                                class="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                                [style.width.%]="item.value"
                                [style.background-color]="colorMap[item.color]"
                            ></div>
                        </div>
                    </div>
                }
            </div>
        </div>
    `
})
export class BestSellingWidget {
    @Input() title = '';
    @Input() score: ScoreItems[] = [];

    // Mapa de cores nomeadas → hex (alinhado com a paleta do PrimeNG/Tailwind)
    readonly colorMap: Record<string, string> = {
        green: '#22c55e',
        blue: '#3b82f6',
        orange: '#f97316',
        purple: '#a855f7',
        red: '#ef4444',
        cyan: '#06b6d4',
        teal: '#14b8a6',
        pink: '#ec4899'
    };

    overallScore = computed(() =>
        this.score.length ? Math.round(this.score.reduce((a, b) => a + b.value, 0) / this.score.length) : 0
    );

    criticalCount = computed(() => this.score.filter((i) => i.value < 70).length);
}
