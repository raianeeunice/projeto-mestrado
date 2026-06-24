import { ScoreItems } from '@/app/models/score-items.model';
import { Component } from '@angular/core';
import { BestSellingWidget } from './components/bestsellingwidget';
import { StatsWidget } from './components/statswidget';

@Component({
    selector: 'app-dashboard',
    imports: [StatsWidget, BestSellingWidget],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <app-stats-widget class="contents" />

            <div class="col-span-12 xl:col-span-6">
                <app-best-selling-widget title="INVEST" [score]="investScore" />
            </div>

            <div class="col-span-12 xl:col-span-6">
                <app-best-selling-widget title="BDD" [score]="bddScore" />
            </div>
        </div>
    `
})
export class Dashboard {
    bddScore: ScoreItems[] = [
        {
            title: 'Unique',
            subtitle: 'Único',
            value: 92,
            color: 'green'
        },
        {
            title: 'Integral',
            subtitle: 'Íntegro',
            value: 81,
            color: 'blue'
        },
        {
            title: 'Essential',
            subtitle: 'Essencial',
            value: 76,
            color: 'orange'
        },
        {
            title: 'Singular',
            subtitle: 'Singular',
            value: 88,
            color: 'purple'
        },
        {
            title: 'Complete',
            subtitle: 'Completo',
            value: 69,
            color: 'red'
        },
        {
            title: 'Clear',
            subtitle: 'Claro',
            value: 95,
            color: 'cyan'
        },
        {
            title: 'Focused',
            subtitle: 'Focado',
            value: 84,
            color: 'teal'
        },
        {
            title: 'Ubiquitous',
            subtitle: 'Ubíquo',
            value: 73,
            color: 'pink'
        }
    ];

    // Adicione trend nos itens que já têm histórico:
    investScore: ScoreItems[] = [
        { title: 'Independent', subtitle: 'Independente', value: 91, color: 'green', trend: +2 },
        { title: 'Negotiable', subtitle: 'Negociável', value: 74, color: 'cyan', trend: -3 },
        { title: 'Valuable', subtitle: 'Valorosa', value: 96, color: 'pink', trend: +1 },
        { title: 'Estimable', subtitle: 'Estimável', value: 63, color: 'orange', trend: +5 }, // crítico!
        { title: 'Small', subtitle: 'Pequena', value: 79, color: 'purple', trend: 0 },
        { title: 'Testable', subtitle: 'Testável', value: 87, color: 'teal', trend: +4 }
    ];
}
