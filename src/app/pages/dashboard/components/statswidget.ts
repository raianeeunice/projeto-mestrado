import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
    selector: 'app-stats-widget',
    standalone: true,
    imports: [CommonModule],
    template: `
        @for (stat of stats; track stat.label) {
            <div class="col-span-12 sm:col-span-6 xl:col-span-3">
                <div class="card h-full flex flex-col gap-3">
                    <div class="flex items-start justify-between">
                        <span class="text-surface-500 dark:text-surface-400 text-base font-medium leading-tight">
                            {{ stat.label }}
                        </span>
                        <!-- Ícone com cor semântica -->
                        <span
                            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                            [style.background-color]="stat.iconBg"
                        >
                            <i [class]="'pi ' + stat.icon + ' text-base'" [style.color]="stat.iconColor"></i>
                        </span>
                    </div>

                    <div class="flex items-end justify-between">
                        <span class="text-3xl font-bold text-surface-900 dark:text-surface-0">
                            {{ stat.value }}{{ stat.suffix ?? '' }}
                        </span>
                        <!-- Tendência do período -->
                        @if (stat.trend !== undefined) {
                            <span
                                class="text-base px-2 py-0.5 rounded-full font-semibold"
                                [class]="
                                    stat.trend > 0
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                "
                            >
                                {{ stat.trend > 0 ? '▲' : '▼' }} {{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%
                            </span>
                        }
                    </div>

                    @if (stat.description) {
                        <span class="text-surface-400 text-base">{{ stat.description }}</span>
                    }
                </div>
            </div>
        }
    `
})
export class StatsWidget {
    stats = [
        {
            label: 'Histórias Analisadas',
            value: 152,
            icon: 'pi-book',
            iconBg: '#eff6ff',
            iconColor: '#3b82f6',
            trend: +12,
            description: 'últimos 30 dias'
        },
        {
            label: 'Score Médio INVEST',
            value: 78,
            suffix: '%',
            icon: 'pi-chart-line',
            iconBg: '#fdf4ff',
            iconColor: '#a855f7',
            trend: +3,
            description: 'vs. mês anterior'
        },
        {
            label: 'Qualidade Média BDD',
            value: 8,
            icon: 'pi-verified',
            iconBg: '#f0fdf4',
            iconColor: '#22c55e',
            trend: 0,
            description: 'escala de 0 a 10'
        },
        {
            label: 'Histórias Reprovadas',
            value: 10,
            icon: 'pi-times-circle',
            iconBg: '#fef2f2',
            iconColor: '#ef4444',
            trend: -8, // negativo = bom aqui, ajuste a semântica se quiser
            description: 'requerem revisão'
        }
    ];
}
