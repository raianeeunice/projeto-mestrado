import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

interface TopicSummary {
    icon: string;
    title: string;
    description: string;
    bgClass: string;
    iconClass: string;
}

interface TakeAway {
    icon: string;
    label: string;
    bgClass: string;
    iconBgClass: string;
}

@Component({
    selector: 'app-conclusion',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                <span class="text-primary-500">Conclusão</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Requisitos bem definidos são a fundação de todo software que realmente funciona.
            </p>

            <div class="flex flex-col gap-8">
                <!-- Parágrafo de abertura -->
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    A Engenharia de Requisitos é uma das bases mais importantes do desenvolvimento de software. Ela
                    ajuda equipes a entender problemas, alinhar expectativas e construir soluções mais eficientes —
                    muito antes de qualquer linha de código ser escrita.
                </p>

                <!-- Recapitulação dos tópicos -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        O que você viu neste guia:
                    </p>

                    @for (topic of topicSummaries; track topic.title) {
                        <div
                            class="flex items-start gap-4 p-4
                                    bg-white dark:bg-surface-800
                                    border border-surface-200 dark:border-surface-700
                                    rounded-xl"
                        >
                            <div
                                class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-xl"
                                [class]="topic.bgClass"
                            >
                                <span [class]="topic.iconClass">{{ topic.icon }}</span>
                            </div>
                            <div>
                                <p class="text-base font-semibold text-surface-900 dark:text-surface-0 mb-0.5">
                                    {{ topic.title }}
                                </p>
                                <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                    {{ topic.description }}
                                </p>
                            </div>
                        </div>
                    }
                </div>

                <!-- Parágrafo central -->
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Abordagens modernas como Histórias de Usuário, INVEST e BDD tornam esse processo mais colaborativo,
                    simples e próximo da realidade do negócio. Já técnicas de avaliação de qualidade ajudam a reduzir
                    ambiguidades e melhorar a comunicação entre todos os envolvidos.
                </p>

                <!-- Takeaways visuais -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    @for (item of takeAways; track item.label) {
                        <div
                            class="flex flex-col items-center text-center gap-3 p-5
                                    rounded-xl border border-surface-200 dark:border-surface-700
                                    bg-white dark:bg-surface-800"
                        >
                            <div
                                class="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                                [class]="item.iconBgClass"
                            >
                                {{ item.icon }}
                            </div>
                            <p class="text-base font-semibold text-surface-700 dark:text-surface-300 leading-snug">
                                {{ item.label }}
                            </p>
                        </div>
                    }
                </div>

                <!-- Destaque final -->
                <div
                    class="relative overflow-hidden p-6
                            bg-primary-50 dark:bg-primary-900/20
                            border border-primary-200 dark:border-primary-800
                            rounded-2xl"
                >
                    <!-- Detalhe decorativo -->
                    <div
                        class="absolute top-0 right-0 w-32 h-32 opacity-5
                                bg-primary-500 rounded-full -translate-y-1/2 translate-x-1/2"
                    ></div>
                    <div
                        class="absolute bottom-0 left-0 w-20 h-20 opacity-5
                                bg-primary-500 rounded-full translate-y-1/2 -translate-x-1/2"
                    ></div>

                    <div class="relative flex flex-col gap-3">
                        <span
                            class="font-mono text-base text-primary-400 dark:text-primary-500
                                     tracking-[0.2em] uppercase"
                        >
                            Para lembrar
                        </span>
                        <p class="text-primary-900 dark:text-primary-100 text-xl font-semibold leading-relaxed">
                            Requisitos bem definidos significam menos retrabalho, menos erros e softwares que realmente
                            atendem às necessidades dos usuários.
                        </p>
                    </div>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class Conclusion {
    readonly topicSummaries: TopicSummary[] = [
        {
            icon: '📐',
            title: 'Engenharia de Requisitos',
            description:
                'A disciplina que conecta as necessidades do negócio à solução tecnológica, evitando ambiguidades desde o início.',
            bgClass: 'bg-sky-100 dark:bg-sky-900/40',
            iconClass: 'text-sky-600 dark:text-sky-300'
        },
        {
            icon: '📦',
            title: 'Tipos de Requisitos',
            description:
                'Funcionais, não funcionais e de domínio — cada categoria cobre um aspecto diferente do que o sistema deve ser e fazer.',
            bgClass: 'bg-violet-100 dark:bg-violet-900/40',
            iconClass: 'text-violet-600 dark:text-violet-300'
        },
        {
            icon: '🗂️',
            title: 'Histórias de Usuário',
            description:
                'Uma forma leve e colaborativa de documentar requisitos, focada no valor entregue ao usuário final.',
            bgClass: 'bg-emerald-100 dark:bg-emerald-900/40',
            iconClass: 'text-emerald-600 dark:text-emerald-300'
        },
        {
            icon: '✅',
            title: 'Princípio INVEST',
            description:
                'Seis critérios objetivos para avaliar se uma história de usuário está bem escrita e pronta para desenvolvimento.',
            bgClass: 'bg-amber-100 dark:bg-amber-900/40',
            iconClass: 'text-amber-600 dark:text-amber-300'
        },
        {
            icon: '⚡',
            title: 'BDD',
            description:
                'Cenários Dado/Quando/Então que aproximam equipes técnicas e de negócio com uma linguagem comum e verificável.',
            bgClass: 'bg-rose-100 dark:bg-rose-900/40',
            iconClass: 'text-rose-600 dark:text-rose-300'
        },
        {
            icon: '🔍',
            title: 'Qualidade e Checklists',
            description:
                'Atributos de qualidade, Requirements Smells e o checklist de cenários BDD para garantir requisitos confiáveis.',
            bgClass: 'bg-teal-100 dark:bg-teal-900/40',
            iconClass: 'text-teal-600 dark:text-teal-300'
        }
    ];

    readonly takeAways: TakeAway[] = [
        {
            icon: '🔁',
            label: 'Menos retrabalho ao longo do projeto',
            bgClass: 'bg-sky-50 dark:bg-sky-900/20',
            iconBgClass: 'bg-sky-100 dark:bg-sky-900/40'
        },
        {
            icon: '🐛',
            label: 'Menos erros chegando à produção',
            bgClass: 'bg-rose-50 dark:bg-rose-900/20',
            iconBgClass: 'bg-rose-100 dark:bg-rose-900/40'
        },
        {
            icon: '🎯',
            label: 'Softwares que atendem de verdade',
            bgClass: 'bg-emerald-50 dark:bg-emerald-900/20',
            iconBgClass: 'bg-emerald-100 dark:bg-emerald-900/40'
        }
    ];
}
