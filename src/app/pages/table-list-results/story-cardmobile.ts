import { AnalysisResult } from '@/app/models/analysis.model';
import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

function scoreHex(value: number): string {
    if (value >= 80) return '#22c55e';
    if (value >= 70) return '#f97316';
    return '#ef4444';
}

@Component({
    selector: 'app-story-card-mobile',
    standalone: true,
    imports: [DatePipe, ButtonModule, TooltipModule],
    template: `
        <div
            class="rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 p-4 flex flex-col gap-3"
        >
            <div class="flex items-start justify-between gap-2">
                <div class="flex flex-col gap-0.5 min-w-0">
                    <span class="font-mono text-xs font-semibold text-primary-500 truncate">
                        {{ item.analysisId }}
                    </span>
                    <span class="text-base text-surface-800 dark:text-surface-100 leading-snug">
                        {{ narrative }}
                    </span>
                </div>
                <button
                    pButton
                    icon="pi pi-eye"
                    class="p-button-text p-button-sm p-button-secondary shrink-0"
                    (click)="view.emit(item)"
                    pTooltip="Ver detalhes"
                ></button>
            </div>

            @if (criticalCriteria.length > 0) {
                <div class="flex flex-wrap gap-1">
                    @for (c of criticalCriteria; track c) {
                        <span
                            class="text-[10px] font-semibold px-1.5 py-0.5 rounded
                                   bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300"
                        >
                            ⚠ {{ c }}
                        </span>
                    }
                </div>
            }

            <div class="grid grid-cols-3 gap-2 text-center py-1">
                <div class="flex flex-col gap-0.5">
                    <span class="text-[10px] text-surface-400 uppercase tracking-wide">INVEST</span>
                    <span class="text-base font-bold" [style.color]="scoreHex(item.summary.investScore)">
                        {{ item.summary.investScore }}%
                    </span>
                </div>
                <div class="flex flex-col gap-0.5">
                    <span class="text-[10px] text-surface-400 uppercase tracking-wide">BDD</span>
                    <span class="text-base font-bold" [style.color]="scoreHex(item.summary.acceptanceCriteriaScore)">
                        {{ item.summary.acceptanceCriteriaScore }}%
                    </span>
                </div>
                <div class="flex flex-col gap-0.5">
                    <span class="text-[10px] text-surface-400 uppercase tracking-wide">Geral</span>
                    <span
                        class="inline-flex items-center justify-center w-8 h-8 mx-auto rounded-full text-base font-black border-2"
                        [style.border-color]="scoreHex(item.summary.overallScore)"
                        [style.color]="scoreHex(item.summary.overallScore)"
                    >
                        {{ item.summary.overallScore }}
                    </span>
                </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-surface-100 dark:border-surface-800">
                <span class="text-xs text-surface-400 dark:text-surface-500">
                    {{ item.metadata.createdAt | date: 'dd/MM/yyyy' }}
                </span>
                @if (approved) {
                    <span
                        class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full
                               bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                    >
                        <i class="pi pi-check text-[9px]"></i> Aprovada
                    </span>
                } @else {
                    <span
                        class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full
                               bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300"
                    >
                        <i class="pi pi-times text-[9px]"></i> Reprovada
                    </span>
                }
            </div>
        </div>
    `
})
export class StoryCardMobile {
    @Input({ required: true }) item!: AnalysisResult;
    @Input() narrative = '';
    @Input() criticalCriteria: string[] = [];
    @Input() approved = false;

    @Output() view = new EventEmitter<AnalysisResult>();

    readonly scoreHex = scoreHex;
}
