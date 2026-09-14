import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

interface RequirementType {
    icon: string;
    title: string;
    subtitle: string;
    description: string;
    example: string;
    bgClass: string;
    iconClass: string;
    borderClass: string;
    badgeClass: string;
}

@Component({
    selector: 'app-software-requirements',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <section class="flex flex-col gap-2 mb-4">
                <h1
                    class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
                >
                    Requisitos de<br />
                    <span class="text-primary-500">Software</span>
                </h1>

                <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                    Tudo aquilo que o sistema precisa fazer para atender às necessidades das pessoas.
                </p>
            </section>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-lg leading-relaxed">
                    Requisitos são descrições das funcionalidades, comportamentos e regras que um sistema deve possuir.
                    De forma simples, eles representam tudo aquilo que o software precisa fazer para atender às
                    necessidades das pessoas envolvidas no projeto.
                </p>

                <!-- Os três grupos -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        Os requisitos geralmente são divididos em três grandes grupos:
                    </p>

                    @for (type of requirementTypes; track type.title) {
                        <div
                            class="flex items-stretch gap-0 rounded-xl overflow-hidden
                                    border border-surface-200 dark:border-surface-700"
                        >
                            <!-- Ícone lateral -->
                            <div class="flex items-center justify-center w-14 shrink-0 text-2xl" [class]="type.bgClass">
                                <span [class]="type.iconClass">{{ type.icon }}</span>
                            </div>

                            <!-- Conteúdo -->
                            <div
                                class="flex-1 px-5 py-4
                                        bg-white dark:bg-surface-800
                                        flex flex-col gap-2"
                            >
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-base font-bold text-surface-900 dark:text-surface-0 leading-none">
                                        {{ type.title }}
                                    </span>
                                    <span
                                        class="text-base font-medium px-2 py-0.5 rounded-full"
                                        [class]="type.badgeClass"
                                    >
                                        {{ type.subtitle }}
                                    </span>
                                </div>
                                <p class="text-base text-surface-600 dark:text-surface-400 leading-relaxed">
                                    {{ type.description }}
                                </p>
                                <div class="mt-1 flex items-baseline gap-2">
                                    <span
                                        class="text-base font-mono text-surface-400 dark:text-surface-500 uppercase tracking-wider shrink-0"
                                    >
                                        ex:
                                    </span>
                                    <span class="text-base italic text-surface-500 dark:text-surface-400">
                                        "{{ type.example }}"
                                    </span>
                                </div>
                            </div>
                        </div>
                    }
                </div>

                <!-- Por que clareza importa -->
                <div
                    class="flex flex-col gap-4 p-5
                            bg-surface-100 dark:bg-surface-800
                            border border-surface-200 dark:border-surface-700
                            rounded-xl"
                >
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        Por que a clareza dos requisitos importa?
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        @for (item of clarityItems; track item.label) {
                            <div class="flex items-start gap-3">
                                <span class="text-lg shrink-0 mt-0.5">{{ item.icon }}</span>
                                <div>
                                    <p class="text-base font-semibold text-surface-800 dark:text-surface-200">
                                        {{ item.label }}
                                    </p>
                                    <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                        {{ item.detail }}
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
                        Quanto mais claros e bem definidos forem os requisitos, maiores as chances de o software
                        funcionar corretamente e entregar valor real aos usuários.
                    </p>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class SoftwareRequirements {
    readonly requirementTypes: RequirementType[] = [
        {
            icon: '⚙️',
            title: 'Funcionais',
            subtitle: 'o que o sistema faz',
            description:
                'Descrevem funcionalidades concretas que o sistema deve oferecer — ações, comportamentos e respostas a entradas dos usuários.',
            example: 'O usuário pode realizar login com e-mail e senha.',
            bgClass: 'bg-sky-100 dark:bg-sky-900/40',
            iconClass: 'text-sky-600 dark:text-sky-300',
            borderClass: 'border-sky-200',
            badgeClass: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
        },
        {
            icon: '🛡️',
            title: 'Não Funcionais',
            subtitle: 'como o sistema se comporta',
            description:
                'Definem características de qualidade do sistema, como desempenho, segurança, disponibilidade e usabilidade.',
            example: 'O sistema deve responder em menos de 2 segundos para 99% das requisições.',
            bgClass: 'bg-violet-100 dark:bg-violet-900/40',
            iconClass: 'text-violet-600 dark:text-violet-300',
            borderClass: 'border-violet-200',
            badgeClass: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        },
        {
            icon: '🏢',
            title: 'De Domínio',
            subtitle: 'regras do negócio',
            description:
                'Representam regras específicas do contexto do negócio, como cálculos financeiros, processos internos ou normas regulatórias.',
            example: 'Descontos acima de 20% exigem aprovação do gerente.',
            bgClass: 'bg-emerald-100 dark:bg-emerald-900/40',
            iconClass: 'text-emerald-600 dark:text-emerald-300',
            borderClass: 'border-emerald-200',
            badgeClass: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
        }
    ];

    readonly clarityItems = [
        {
            icon: '✅',
            label: 'Menos retrabalho',
            detail: 'Equipes sabem o que construir desde o início, evitando implementações desnecessárias.'
        },
        {
            icon: '🎯',
            label: 'Expectativas alinhadas',
            detail: 'Clientes e desenvolvedores compartilham o mesmo entendimento do produto.'
        },
        {
            icon: '🧪',
            label: 'Facilidade de teste',
            detail: 'Requisitos claros geram critérios de aceite objetivos e fáceis de validar.'
        },
        {
            icon: '📅',
            label: 'Estimativas mais precisas',
            detail: 'Escopo bem definido reduz surpresas e permite planejamento mais confiável.'
        }
    ];
}
