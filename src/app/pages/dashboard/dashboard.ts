import { INVEST_LABELS, INVEST_ORDER, INVEST_SUBTITLES } from '@/app/models/analysis.model';
import { ScoreItems } from '@/app/models/score-items.model';
import { Component, computed, inject } from '@angular/core';
import { AnalysisStateService } from '../service/analysis-state.service';
import { BestSellingWidget } from './components/bestsellingwidget';
import { StatItem, StatsWidget } from './components/statswidget';

const INVEST_COLORS: Record<(typeof INVEST_ORDER)[number], string> = {
    independent: 'green',
    negotiable: 'cyan',
    valuable: 'pink',
    estimable: 'orange',
    small: 'purple',
    testable: 'teal'
};

const SCALE_MAX = 5;

const BDD_ATTRS: { key: string; label: string; subtitle: string; color: string }[] = [
    { key: 'unique', label: 'Unique', subtitle: 'Único', color: 'green' },
    { key: 'integral', label: 'Integral', subtitle: 'Íntegro', color: 'blue' },
    { key: 'essential', label: 'Essential', subtitle: 'Essencial', color: 'orange' },
    { key: 'singular', label: 'Singular', subtitle: 'Singular', color: 'purple' },
    { key: 'complete', label: 'Complete', subtitle: 'Completo', color: 'red' },
    { key: 'clear', label: 'Clear', subtitle: 'Claro', color: 'cyan' },
    { key: 'focused', label: 'Focused', subtitle: 'Focado', color: 'teal' },
    { key: 'ubiquitous', label: 'Ubiquitous', subtitle: 'Ubíquo', color: 'pink' }
];

function avg(values: number[]): number {
    return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

@Component({
    selector: 'app-dashboard',
    imports: [StatsWidget, BestSellingWidget],
    template: `
        <div class="flex flex-col gap-8 pb-10 h-full">
            <app-stats-widget [stats]="stats()" />

            @if (hasData()) {
                <div class="flex flex-col lg:flex-row gap-8 w-full h-full overflow-y-auto pr-[10px]">
                    <div class="w-full h-full lg:flex-1 lg:min-w-0">
                        <app-best-selling-widget
                            title="INVEST"
                            [score]="investScore()"
                            [overallScoreOverride]="avgInvestScore()"
                        />
                    </div>

                    <div class="w-full h-full lg:flex-1 lg:min-w-0">
                        <app-best-selling-widget
                            class="flex flex-col"
                            title="BDD"
                            [score]="bddScore()"
                            [overallScoreOverride]="avgAceiteScore()"
                        />
                    </div>
                </div>
            } @else {
                <div class="card flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <span class="text-4xl">📊</span>
                    <p class="text-base text-surface-500 dark:text-surface-400">
                        Assim que você tiver histórias salvas, os radares de INVEST e Critérios de Aceite aparecem aqui.
                    </p>
                </div>
            }
        </div>
    `
})
export class Dashboard {
    private readonly state = inject(AnalysisStateService);

    private readonly items = this.state.savedAnalyses;

    hasData = computed(() => this.items().length > 0);

    avgInvestScore = computed(() => avg(this.items().map((i) => i.summary.investScore)));
    avgAceiteScore = computed(() => avg(this.items().map((i) => i.summary.acceptanceCriteriaScore)));

    stats = computed<StatItem[]>(() => {
        const list = this.items();
        const total = list.length;

        const reprovadas = list.filter((i) => i.summary.overallScore < 70).length;

        return [
            {
                label: 'Histórias Analisadas',
                value: total,
                icon: 'pi-book',
                iconBg: '#eff6ff',
                iconColor: '#3b82f6',
                description: 'Total de histórias salvas'
            },
            {
                label: 'Score Médio INVEST',
                value: this.avgInvestScore(),
                suffix: '%',
                icon: 'pi-chart-line',
                iconBg: '#fdf4ff',
                iconColor: '#a855f7',
                description: 'Média das histórias salvas'
            },
            {
                label: 'Qualidade Média — Critérios de Aceite',
                value: this.avgAceiteScore(),
                suffix: '%',
                icon: 'pi-chart-line',
                iconBg: '#fff1f8',
                iconColor: '#f12ac6',
                description: 'Média das histórias salvas'
            },
            {
                label: 'Histórias Reprovadas',
                value: reprovadas,
                icon: 'pi-times-circle',
                iconBg: '#fef2f2',
                iconColor: '#ef4444',
                description: 'Considera Score geral abaixo de 70%'
            }
        ];
    });

    investScore = computed<ScoreItems[]>(() => {
        const list = this.items();

        return INVEST_ORDER.map((key) => {
            const scores = list
                .map((i) => i.investAnalysis[key]?.score)
                .filter((s): s is number => typeof s === 'number');

            return {
                title: INVEST_LABELS[key],
                subtitle: INVEST_SUBTITLES[key],
                value: Math.round((avg(scores) / SCALE_MAX) * 100),
                color: INVEST_COLORS[key]
            };
        });
    });

    bddScore = computed<ScoreItems[]>(() => {
        const list = this.items();
        const allAttrs = list.flatMap((i) =>
            (i.acceptanceCriteriaAnalysis ?? []).flatMap((ca) => Object.entries(ca.attributes))
        );

        if (allAttrs.length === 0) return [];

        return BDD_ATTRS.map((attr) => {
            const scores = allAttrs.filter(([key]) => key === attr.key).map(([, v]) => v.score);

            return {
                title: attr.label,
                subtitle: attr.subtitle,
                value: Math.round((avg(scores) / SCALE_MAX) * 100),
                color: attr.color
            };
        });
    });
}
