import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Checkbox } from 'primeng/checkbox';
import { RequirementsLayout } from './requirements-layout';

type Scope = 'Funcionalidade' | 'Cenário' | 'Etapa';

interface ChecklistItem {
    id: number;
    question: string;
    scope: Scope;
    attribute: string;
    checked: boolean;
}

@Component({
    selector: 'app-checklist',
    standalone: true,
    imports: [RequirementsLayout, Checkbox, FormsModule],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                Checklist de<br />
                <span class="text-primary-500">Cenários BDD</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Critérios de qualidade para avaliar seus cenários antes de implementá-los.
            </p>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Assim como acontece com histórias de usuário, cenários BDD também podem ser avaliados com critérios
                    de qualidade. Pesquisadores propuseram checklists com perguntas que ajudam equipes a identificar
                    problemas nos cenários — especialmente úteis para equipes iniciantes.
                </p>

                <!-- Filtros de escopo -->
                <div class="flex flex-col gap-3">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-base font-medium text-surface-500 dark:text-surface-400 mr-1">
                            Filtrar por escopo:
                        </span>
                        @for (scope of scopes; track scope.value) {
                            <button
                                type="button"
                                (click)="activeScope = scope.value"
                                class="px-3 py-1 rounded-full text-base font-medium border transition-colors duration-150"
                                [class]="
                                    activeScope === scope.value
                                        ? scope.activeClass
                                        : 'border-surface-200 dark:border-surface-700 text-surface-500 dark:text-surface-400 bg-white dark:bg-surface-800'
                                "
                            >
                                {{ scope.label }}
                            </button>
                        }
                    </div>
                </div>

                <!-- Tabela de checklist -->
                <div class="flex flex-col gap-2">
                    @for (item of filteredItems; track item.id) {
                        <div
                            class="flex items-start gap-4 p-4
                                    bg-white dark:bg-surface-800
                                    border border-surface-200 dark:border-surface-700
                                    rounded-xl transition-all duration-150"
                        >
                            <!-- ID -->
                            <span
                                class="font-mono text-base font-bold
                                         text-surface-300 dark:text-surface-600
                                         shrink-0 w-6 text-right mt-0.5"
                            >
                                {{ item.id }}
                            </span>

                            <!-- Conteúdo principal -->
                            <div class="flex-1 flex flex-col gap-2">
                                <p class="text-base text-surface-800 dark:text-surface-200 leading-relaxed">
                                    {{ item.question }}
                                </p>
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span
                                        class="text-base font-medium px-2 py-0.5 rounded-full"
                                        [class]="getScopeBadgeClass(item.scope)"
                                    >
                                        {{ item.scope }}
                                    </span>
                                    <span
                                        class="text-base font-medium px-2 py-0.5 rounded-full
                                                 bg-surface-100 dark:bg-surface-700
                                                 text-surface-500 dark:text-surface-400"
                                    >
                                        {{ item.attribute }}
                                    </span>
                                </div>
                            </div>

                            <!-- Checkbox decorativo -->
                            <div class="flex items-center">
                                <p-checkbox [inputId]="'check-' + item.id" [binary]="true" [(ngModel)]="item.checked" />
                            </div>
                        </div>
                    }
                </div>

                <!-- Legenda de atributos -->
                <div
                    class="flex flex-col gap-3 p-4
                            bg-surface-100 dark:bg-surface-800
                            border border-surface-200 dark:border-surface-700
                            rounded-xl"
                >
                    <p class="text-base font-semibold text-surface-700 dark:text-surface-300">Atributos avaliados</p>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        @for (attr of attributes; track attr.name) {
                            <div class="flex items-center gap-2">
                                <div class="w-2 h-2 rounded-full shrink-0" [class]="attr.dotClass"></div>
                                <span class="text-base text-surface-600 dark:text-surface-400">
                                    {{ attr.name }}
                                </span>
                            </div>
                        }
                    </div>
                </div>

                <!-- Fonte -->
                <p
                    class="text-base text-surface-400 dark:text-surface-600 italic leading-relaxed
                           border-t border-surface-200 dark:border-surface-700 pt-4"
                >
                    Tabela adaptada de: OLIVEIRA; MARCZAK; MORALLES (2019). Checklist baseado em perguntas para
                    avaliação da qualidade de cenários BDD.
                </p>
            </div>
        </app-requirements-layout>
    `
})
export class Checklist {
    activeScope: Scope | 'Todos' = 'Todos';
    checkboxValue: any[] = [];

    readonly scopes: { label: string; value: Scope | 'Todos'; activeClass: string }[] = [
        {
            label: 'Todos',
            value: 'Todos',
            activeClass:
                'border-primary-400 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
        },
        {
            label: 'Funcionalidade',
            value: 'Funcionalidade',
            activeClass: 'border-violet-400 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300'
        },
        {
            label: 'Cenário',
            value: 'Cenário',
            activeClass: 'border-sky-400 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
        },
        {
            label: 'Etapa',
            value: 'Etapa',
            activeClass:
                'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
        }
    ];

    readonly checklistItems: ChecklistItem[] = [
        {
            id: 1,
            question:
                'O valor de negócio ou resultado da funcionalidade pode ser identificado a partir de sua descrição?',
            scope: 'Funcionalidade',
            attribute: 'Unicidade',
            checked: false
        },
        {
            id: 2,
            question: 'O arquivo de funcionalidades apresenta cenários ausentes ou não cobertos?',
            scope: 'Funcionalidade',
            attribute: 'Completude',
            checked: false
        },
        {
            id: 3,
            question: 'O cenário contém todas as informações necessárias para seu entendimento?',
            scope: 'Cenário',
            attribute: 'Completude',
            checked: false
        },
        {
            id: 4,
            question: 'O cenário possui etapas que podem ser removidas sem comprometer seu entendimento?',
            scope: 'Cenário',
            attribute: 'Essencialidade',
            checked: false
        },
        {
            id: 5,
            question: 'O quão distinto este cenário é em relação aos demais?',
            scope: 'Cenário',
            attribute: 'Unicidade',
            checked: false
        },
        {
            id: 6,
            question:
                'A ação principal do cenário pode ser identificada a partir de seu título e está coerente com sua descrição?',
            scope: 'Cenário',
            attribute: 'Singularidade',
            checked: false
        },
        {
            id: 7,
            question:
                'Os resultados ou verificações do cenário podem ser identificados a partir de seu título e estão coerentes com sua descrição?',
            scope: 'Cenário',
            attribute: 'Singularidade',
            checked: false
        },
        {
            id: 8,
            question: 'O cenário respeita o significado e a ordem natural das palavras-chave da linguagem Gherkin?',
            scope: 'Cenário',
            attribute: 'Integridade',
            checked: false
        },
        {
            id: 9,
            question: 'A etapa utiliza corretamente termos de negócio, incluindo um ator apropriado?',
            scope: 'Etapa',
            attribute: 'Linguagem Ubíqua',
            checked: false
        },
        {
            id: 10,
            question: 'A etapa contém detalhes que podem ser removidos sem afetar seu significado?',
            scope: 'Etapa',
            attribute: 'Essencialidade',
            checked: false
        },
        {
            id: 11,
            question: 'A etapa expressa claramente o que está sendo feito, utilizando uma escrita declarativa?',
            scope: 'Etapa',
            attribute: 'Foco',
            checked: false
        },
        {
            id: 12,
            question: 'A etapa evita interpretações ambíguas, vagas ou enganosas?',
            scope: 'Etapa',
            attribute: 'Clareza',
            checked: false
        }
    ];

    readonly attributes = [
        { name: 'Unicidade', dotClass: 'bg-violet-400' },
        { name: 'Completude', dotClass: 'bg-sky-400' },
        { name: 'Essencialidade', dotClass: 'bg-emerald-400' },
        { name: 'Singularidade', dotClass: 'bg-amber-400' },
        { name: 'Integridade', dotClass: 'bg-rose-400' },
        { name: 'Linguagem Ubíqua', dotClass: 'bg-teal-400' },
        { name: 'Foco', dotClass: 'bg-orange-400' },
        { name: 'Clareza', dotClass: 'bg-indigo-400' }
    ];

    get filteredItems(): ChecklistItem[] {
        if (this.activeScope === 'Todos') return this.checklistItems;
        return this.checklistItems.filter((i) => i.scope === this.activeScope);
    }

    getScopeBadgeClass(scope: Scope): string {
        const map: Record<Scope, string> = {
            Funcionalidade: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300',
            Cenário: 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300',
            Etapa: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
        };
        return map[scope];
    }
}
