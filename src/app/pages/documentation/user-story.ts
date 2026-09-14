import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

@Component({
    selector: 'app-user-story',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                Histórias de<br />
                <span class="text-primary-500">Usuário</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Requisitos mais simples, objetivos e focados em quem realmente importa.
            </p>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Com a popularização das metodologias ágeis, surgiram formas mais leves e flexíveis de documentar
                    requisitos. Uma das mais utilizadas atualmente são as
                    <strong class="text-surface-900 dark:text-surface-0 font-semibold"> Histórias de Usuário </strong>
                    (User Stories). Em vez de documentos longos e complexos, elas descrevem necessidades de forma
                    simples e focada no valor para o usuário.
                </p>

                <!-- Formato padrão -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        O formato mais conhecido é:
                    </p>

                    <div
                        class="bg-surface-100 dark:bg-surface-800
                                border border-surface-200 dark:border-surface-700
                                rounded-xl p-6 flex flex-col gap-3"
                    >
                        @for (line of formatLines; track line.role) {
                            <div class="flex items-start gap-3">
                                <span
                                    class="text-base font-mono font-bold uppercase tracking-wider
                                             text-surface-400 dark:text-surface-500
                                             w-20 shrink-0 pt-0.5"
                                >
                                    {{ line.role }}
                                </span>
                                <span class="text-base text-surface-600 dark:text-surface-300 leading-relaxed">
                                    {{ line.template }}
                                </span>
                            </div>
                        }
                    </div>
                </div>

                <!-- Exemplo real -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">Por exemplo:</p>

                    <div
                        class="border-l-2 border-primary-500 pl-5 py-4
                                bg-primary-50 dark:bg-primary-900/20
                                rounded-r-xl flex flex-col gap-3"
                    >
                        @for (line of exampleLines; track line.role) {
                            <div class="flex items-start gap-3">
                                <span
                                    class="text-base font-mono font-bold uppercase tracking-wider
                                             text-primary-400 dark:text-primary-500
                                             w-20 shrink-0 pt-0.5"
                                >
                                    {{ line.role }}
                                </span>
                                <span class="text-base text-surface-700 dark:text-surface-300 leading-relaxed">
                                    {{ line.value }}
                                </span>
                            </div>
                        }
                    </div>
                </div>

                <!-- Benefício -->
                <div
                    class="flex gap-3 p-4
                            bg-amber-50 dark:bg-amber-900/20
                            border border-orange-300 dark:border-orange-700
                            rounded-xl"
                >
                    <span class="text-orange-500 text-xl shrink-0 mt-0.5" aria-hidden="true">💡</span>
                    <p class="text-amber-900 dark:text-amber-200 text-base leading-relaxed">
                        Esse formato facilita a comunicação entre desenvolvedores, clientes e demais participantes do
                        projeto, tornando os requisitos mais fáceis de entender e discutir.
                    </p>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class UserStory {
    readonly formatLines = [
        { role: 'Como', template: '[tipo de usuário],' },
        { role: 'Eu quero', template: '[objetivo],' },
        { role: 'Para', template: '[benefício].' }
    ];

    readonly exampleLines = [
        { role: 'Como', value: 'cliente,' },
        { role: 'Eu quero', value: 'recuperar minha senha,' },
        { role: 'Para', value: 'conseguir acessar minha conta novamente.' }
    ];
}
