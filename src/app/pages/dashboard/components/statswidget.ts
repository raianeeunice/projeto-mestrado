import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export interface StatItem {
    label: string;
    value: number;
    suffix?: string;
    icon: string;
    iconBg: string;
    iconColor: string;
    trend?: number;
    description?: string;
}

@Component({
    selector: 'app-stats-widget',
    standalone: true,
    imports: [CommonModule],
    styles: `
        .stats-scroll {
            scrollbar-width: none;
            -ms-overflow-style: none;
            -webkit-overflow-scrolling: touch;
        }
        .stats-scroll::-webkit-scrollbar {
            display: none;
        }
    `,
    template: `
        <div class="stats-scroll flex gap-6 overflow-x-auto">
            @for (stat of stats; track stat.label) {
                <div class="min-w-[220px] flex-1">
                    <div class="card h-full flex flex-col gap-3">
                        <div class="flex items-start justify-between">
                            <span class="text-surface-500 dark:text-surface-400 text-base font-medium leading-tight">
                                {{ stat.label }}
                            </span>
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
        </div>
    `
})
export class StatsWidget {
    @Input() stats: StatItem[] = [];
}
