import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

interface InvestItem {
    letter: string;
    word: string;
    translation: string;
    description: string;
    bgClass: string;
    letterClass: string;
    borderClass: string;
}

@Component({
    selector: 'app-invest',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                Princípio<br />
                <span class="text-primary-500">INVEST</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Como identificar boas histórias de usuário.
            </p>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Nem toda história de usuário possui boa qualidade. Para ajudar nessa avaliação, existe o princípio
                    INVEST — um conjunto de critérios para verificar se uma história está bem escrita.
                </p>

                <!-- Acrônimo vertical -->
                <div class="flex flex-col gap-3">
                    @for (item of investItems; track item.letter) {
                        <div
                            class="flex items-stretch gap-0 rounded-xl overflow-hidden
                                    border border-surface-200 dark:border-surface-700"
                        >
                            <!-- Letra destaque -->
                            <div class="flex items-center justify-center w-14 shrink-0" [class]="item.bgClass">
                                <span class="font-mono text-3xl font-black" [class]="item.letterClass">
                                    {{ item.letter }}
                                </span>
                            </div>

                            <!-- Conteúdo -->
                            <div
                                class="flex-1 px-5 py-4
                                        bg-white dark:bg-surface-800
                                        flex flex-col justify-center gap-0.5"
                            >
                                <div class="flex items-baseline gap-2">
                                    <span
                                        class="text-base font-bold
                                                 text-surface-900 dark:text-surface-0"
                                    >
                                        {{ item.word }}
                                    </span>
                                    <span class="text-base text-surface-400 dark:text-surface-500">
                                        {{ item.translation }}
                                    </span>
                                </div>
                                <p class="text-base text-surface-600 dark:text-surface-400 leading-relaxed">
                                    {{ item.description }}
                                </p>
                            </div>
                        </div>
                    }
                </div>

                <!-- Conclusão -->
                <div
                    class="flex gap-3 p-4
                            bg-primary-50 dark:bg-primary-900/20
                            border border-primary-200 dark:border-primary-800
                            rounded-xl"
                >
                    <span class="text-primary-500 text-xl shrink-0 mt-0.5" aria-hidden="true">✦</span>
                    <p class="text-primary-900 dark:text-primary-200 text-base leading-relaxed">
                        Esses critérios ajudam equipes a criarem requisitos mais claros, organizados e fáceis de
                        implementar.
                    </p>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class Invest {
    readonly investItems: InvestItem[] = [
        {
            letter: 'I',
            word: 'Independent',
            translation: '(Independente)',
            description: 'A história deve ser o mais independente possível das demais.',
            bgClass: 'bg-violet-100 dark:bg-violet-900/40',
            letterClass: 'text-violet-600 dark:text-violet-300',
            borderClass: 'border-violet-200'
        },
        {
            letter: 'N',
            word: 'Negotiable',
            translation: '(Negociável)',
            description: 'Detalhes podem evoluir e ser discutidos ao longo do projeto.',
            bgClass: 'bg-sky-100 dark:bg-sky-900/40',
            letterClass: 'text-sky-600 dark:text-sky-300',
            borderClass: 'border-sky-200'
        },
        {
            letter: 'V',
            word: 'Valuable',
            translation: '(Valorosa)',
            description: 'Deve entregar valor real ao usuário ou ao negócio.',
            bgClass: 'bg-emerald-100 dark:bg-emerald-900/40',
            letterClass: 'text-emerald-600 dark:text-emerald-300',
            borderClass: 'border-emerald-200'
        },
        {
            letter: 'E',
            word: 'Estimable',
            translation: '(Estimável)',
            description: 'A equipe deve conseguir estimar o esforço necessário para desenvolvê-la.',
            bgClass: 'bg-amber-100 dark:bg-amber-900/40',
            letterClass: 'text-amber-600 dark:text-amber-300',
            borderClass: 'border-amber-200'
        },
        {
            letter: 'S',
            word: 'Small',
            translation: '(Pequena)',
            description: 'Deve ser pequena o suficiente para ser desenvolvida em pouco tempo.',
            bgClass: 'bg-rose-100 dark:bg-rose-900/40',
            letterClass: 'text-rose-600 dark:text-rose-300',
            borderClass: 'border-rose-200'
        },
        {
            letter: 'T',
            word: 'Testable',
            translation: '(Testável)',
            description: 'Precisa permitir validação e testes claros.',
            bgClass: 'bg-teal-100 dark:bg-teal-900/40',
            letterClass: 'text-teal-600 dark:text-teal-300',
            borderClass: 'border-teal-200'
        }
    ];
}
