import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

interface GherkinKeyword {
    keyword: string;
    role: string;
    description: string;
    bgClass: string;
    keywordClass: string;
}

@Component({
    selector: 'app-bdd',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                BDD <span class="text-surface-400 dark:text-surface-500 font-light">·</span><br />
                <span class="text-primary-500">Behavior-Driven Development</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Descrevendo comportamentos do sistema em uma linguagem que todos entendem.
            </p>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    O
                    <strong class="text-surface-900 dark:text-surface-0 font-semibold"
                        >BDD (Behavior-Driven Development)</strong
                    >, ou Desenvolvimento Orientado a Comportamento, é uma abordagem muito utilizada em projetos ágeis.
                    Seu objetivo é aproximar pessoas técnicas e não técnicas por meio de uma linguagem simples e
                    compreensível para todos.
                </p>

                <!-- Palavras-chave Gherkin -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        A estrutura de um cenário BDD usa três palavras-chave:
                    </p>

                    @for (kw of gherkinKeywords; track kw.keyword) {
                        <div
                            class="flex items-stretch gap-0 rounded-xl overflow-hidden
                                    border border-surface-200 dark:border-surface-700"
                        >
                            <div class="flex items-center justify-center w-24 shrink-0 px-3" [class]="kw.bgClass">
                                <span class="font-mono text-base font-black tracking-wide" [class]="kw.keywordClass">
                                    {{ kw.keyword }}
                                </span>
                            </div>
                            <div
                                class="flex-1 px-5 py-4
                                        bg-white dark:bg-surface-800
                                        flex flex-col justify-center gap-0.5"
                            >
                                <span class="text-base font-bold text-surface-900 dark:text-surface-0">
                                    {{ kw.role }}
                                </span>
                                <p class="text-base text-surface-600 dark:text-surface-400 leading-relaxed">
                                    {{ kw.description }}
                                </p>
                            </div>
                        </div>
                    }
                </div>

                <!-- Exemplo de cenário -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">Exemplo de cenário:</p>

                    <div class="rounded-xl overflow-hidden border border-surface-200 dark:border-surface-700">
                        <!-- Header do bloco de código -->
                        <div
                            class="flex items-center gap-2 px-4 py-2
                                    bg-surface-800 dark:bg-surface-900
                                    border-b border-surface-700"
                        >
                            <div class="flex gap-1.5">
                                <div class="w-3 h-3 rounded-full bg-rose-500 opacity-80"></div>
                                <div class="w-3 h-3 rounded-full bg-amber-400 opacity-80"></div>
                                <div class="w-3 h-3 rounded-full bg-emerald-500 opacity-80"></div>
                            </div>
                            <span class="font-mono text-base text-surface-400 ml-2"> login.feature </span>
                        </div>

                        <!-- Corpo do cenário -->
                        <div class="bg-surface-900 dark:bg-surface-950 px-5 py-4 font-mono text-base leading-loose">
                            <p class="text-surface-400 mb-2"># Funcionalidade: Autenticação de usuário</p>
                            @for (line of scenarioLines; track line.text) {
                                <div class="flex items-start gap-2">
                                    <span class="shrink-0 font-bold" [class]="line.colorClass">
                                        {{ line.keyword }}
                                    </span>
                                    <span class="text-surface-300">{{ line.text }}</span>
                                </div>
                            }
                        </div>
                    </div>
                </div>

                <!-- Benefícios do BDD -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">Por que usar BDD?</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        @for (benefit of benefits; track benefit.label) {
                            <div
                                class="flex items-start gap-3 p-4
                                        bg-white dark:bg-surface-800
                                        border border-surface-200 dark:border-surface-700
                                        rounded-xl"
                            >
                                <span class="text-xl shrink-0">{{ benefit.icon }}</span>
                                <div>
                                    <p class="text-base font-semibold text-surface-900 dark:text-surface-0 mb-0.5">
                                        {{ benefit.label }}
                                    </p>
                                    <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                        {{ benefit.detail }}
                                    </p>
                                </div>
                            </div>
                        }
                    </div>
                </div>

                <!-- Destaque final -->
                <div
                    class="flex gap-3 p-4
                            bg-primary-50 dark:bg-primary-900/20
                            border border-primary-200 dark:border-primary-800
                            rounded-xl"
                >
                    <span class="text-primary-500 text-xl shrink-0 mt-0.5" aria-hidden="true">✦</span>
                    <p class="text-primary-900 dark:text-primary-200 text-base leading-relaxed">
                        Essa abordagem reduz ambiguidades e ajuda a garantir que todos tenham o mesmo entendimento sobre
                        o funcionamento do sistema — antes mesmo de escrever código.
                    </p>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class BDD {
    readonly gherkinKeywords: GherkinKeyword[] = [
        {
            keyword: 'Dado',
            role: 'Contexto inicial',
            description:
                'Define o estado do sistema antes da ação. Descreve as pré-condições necessárias para o cenário.',
            bgClass: 'bg-violet-100 dark:bg-violet-900/40',
            keywordClass: 'text-violet-700 dark:text-violet-300'
        },
        {
            keyword: 'Quando',
            role: 'Ação executada',
            description: 'Descreve o evento ou ação que o usuário (ou sistema) realiza para disparar o comportamento.',
            bgClass: 'bg-sky-100 dark:bg-sky-900/40',
            keywordClass: 'text-sky-700 dark:text-sky-300'
        },
        {
            keyword: 'Então',
            role: 'Resultado esperado',
            description:
                'Define o resultado ou comportamento que deve ocorrer após a ação — o critério de aceite verificável.',
            bgClass: 'bg-emerald-100 dark:bg-emerald-900/40',
            keywordClass: 'text-emerald-700 dark:text-emerald-300'
        }
    ];

    readonly scenarioLines = [
        { keyword: 'Cenário:', text: 'Login com credenciais válidas', colorClass: 'text-amber-300' },
        { keyword: '  Dado', text: 'que o usuário está na tela de login', colorClass: 'text-violet-400' },
        { keyword: '  Quando', text: 'ele informa credenciais válidas', colorClass: 'text-sky-400' },
        { keyword: '  Então', text: 'o sistema deve permitir o acesso', colorClass: 'text-emerald-400' }
    ];

    readonly benefits = [
        {
            icon: '🤝',
            label: 'Colaboração ampliada',
            detail: 'Clientes, analistas e devs escrevem cenários juntos, eliminando ruídos de comunicação.'
        },
        {
            icon: '📖',
            label: 'Documentação viva',
            detail: 'Os cenários servem tanto como especificação quanto como suite de testes automatizados.'
        },
        {
            icon: '🎯',
            label: 'Foco no comportamento',
            detail: 'A equipe pensa no que o sistema faz para o usuário, não em como o código funciona.'
        },
        {
            icon: '🔁',
            label: 'Feedback rápido',
            detail: 'Cenários executáveis permitem detectar regressões assim que o código muda.'
        }
    ];
}
