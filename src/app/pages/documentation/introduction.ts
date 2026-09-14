import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

@Component({
    selector: 'app-introduction',
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                Engenharia de<br />
                <span class="text-primary-500">Requisitos</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                O primeiro passo para criar um bom software começa muito antes do código.
            </p>

            <div class="flex flex-col gap-6">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Quando pensamos em desenvolvimento de software, muita gente imagina apenas programação. Mas antes de
                    escrever qualquer linha de código, existe uma etapa essencial: entender corretamente o problema que
                    precisa ser resolvido. É exatamente aí que entra a
                    <strong class="text-surface-900 dark:text-surface-0 font-semibold">
                        Engenharia de Requisitos </strong
                    >.
                </p>

                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    A Engenharia de Requisitos é a área responsável por descobrir, organizar e documentar tudo o que um
                    sistema deve fazer. Ela funciona como uma ponte entre as necessidades do negócio e a solução
                    tecnológica que será construída.
                </p>

                <!-- Callout informativo -->
                <div
                    class="border-l-2 border-primary-500 pl-5 py-3
                            bg-primary-50 dark:bg-primary-900/20
                            rounded-r-lg"
                >
                    <p class="text-primary-700 dark:text-primary-300 text-base font-semibold mb-3">
                        Em outras palavras, ajuda equipes a responder:
                    </p>
                    <ul class="flex flex-col gap-2">
                        @for (question of questions; track question) {
                            <li class="flex items-start gap-2 text-base text-surface-700 dark:text-surface-300">
                                <span class="text-primary-500 font-bold shrink-0 mt-px">›</span>
                                {{ question }}
                            </li>
                        }
                    </ul>
                </div>

                <!-- Warning -->
                <div
                    class="flex gap-3 p-4
                            bg-amber-50 dark:bg-amber-900/20
                            border border-orange-300 dark:border-orange-700
                            rounded-xl"
                >
                    <span class="text-orange-500 text-xl shrink-0 mt-0.5" aria-hidden="true">⚠</span>
                    <div>
                        <p class="text-orange-600 dark:text-orange-400 text-base font-semibold mb-1">
                            Por que isso importa tanto?
                        </p>
                        <p class="text-amber-900 dark:text-amber-200 text-base leading-relaxed">
                            Muitos problemas em software surgem justamente por requisitos mal definidos, ambíguos ou
                            incompletos. Quando isso acontece, é comum haver retrabalho, atrasos e funcionalidades que
                            não atendem às expectativas dos usuários.
                        </p>
                    </div>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class Introduction {
    readonly questions: string[] = [
        'O que o usuário realmente precisa?',
        'Quais funcionalidades o sistema deve oferecer?',
        'Quais regras e limitações precisam ser respeitadas?',
        'Como garantir que todos entenderam a mesma coisa?'
    ];
}
