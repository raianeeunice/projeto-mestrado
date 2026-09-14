import { Component } from '@angular/core';
import { RequirementsLayout } from './requirements-layout';

interface QualityAttribute {
    icon: string;
    label: string;
    description: string;
}

interface RequirementSmell {
    smell: string;
    description: string;
    bgClass: string;
    textClass: string;
}

@Component({
    selector: 'app-user-story-quality',
    standalone: true,
    imports: [RequirementsLayout],
    template: `
        <app-requirements-layout>
            <h1
                class="font-mono text-4xl sm:text-5xl font-bold
                        text-surface-900 dark:text-surface-0
                        leading-tight mb-3"
            >
                Qualidade dos<br />
                <span class="text-primary-500">Requisitos</span>
            </h1>

            <p class="text-surface-500 dark:text-surface-400 text-xl leading-relaxed mb-10 max-w-xl">
                Por que escrever bem um requisito faz toda a diferença no resultado final.
            </p>

            <div class="flex flex-col gap-8">
                <p class="text-surface-700 dark:text-surface-300 text-base leading-relaxed">
                    Requisitos mal escritos podem gerar interpretações diferentes, erros de implementação e muito
                    retrabalho. Por isso, avaliar a qualidade dos requisitos é uma etapa essencial no desenvolvimento de
                    software.
                </p>

                <!-- Atributos de qualidade -->
                <div class="flex flex-col gap-3">
                    <p class="text-surface-900 dark:text-surface-0 text-base font-semibold">
                        Um requisito de qualidade deve ser:
                    </p>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        @for (attr of qualityAttributes; track attr.label) {
                            <div
                                class="flex items-start gap-3 p-4
                                        bg-white dark:bg-surface-800
                                        border border-surface-200 dark:border-surface-700
                                        rounded-xl"
                            >
                                <span class="text-xl shrink-0">{{ attr.icon }}</span>
                                <div>
                                    <p class="text-base font-semibold text-surface-900 dark:text-surface-0 mb-0.5">
                                        {{ attr.label }}
                                    </p>
                                    <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                        {{ attr.description }}
                                    </p>
                                </div>
                            </div>
                        }
                    </div>
                </div>

                <!-- Norma ISO -->
                <div
                    class="flex gap-3 p-4
                            bg-surface-100 dark:bg-surface-800
                            border border-surface-200 dark:border-surface-700
                            rounded-xl"
                >
                    <span class="text-surface-400 dark:text-surface-500 text-xl shrink-0 mt-0.5" aria-hidden="true"
                        >📋</span
                    >
                    <div>
                        <p class="text-surface-900 dark:text-surface-0 text-base font-semibold mb-1">
                            Padrão internacional
                            <span class="font-mono text-base font-normal text-primary-500 ml-2">
                                ISO/IEC/IEEE 29148
                            </span>
                        </p>
                        <p class="text-surface-600 dark:text-surface-400 text-base leading-relaxed">
                            Existe um padrão internacional que define boas práticas para escrita e validação de
                            requisitos de software. Ele orienta equipes a produzirem requisitos mais consistentes,
                            rastreáveis e verificáveis ao longo de todo o ciclo de desenvolvimento.
                        </p>
                    </div>
                </div>

                <!-- Requirements Smells -->
                <div class="flex flex-col gap-3">
                    <div>
                        <p class="text-surface-900 dark:text-surface-0 text-base font-semibold mb-1">
                            Requirements Smells
                        </p>
                        <p class="text-surface-600 dark:text-surface-400 text-base leading-relaxed">
                            Pesquisadores identificaram problemas recorrentes em requisitos mal escritos, chamados de
                            <em class="not-italic font-semibold text-surface-700 dark:text-surface-300"
                                >Requirements Smells</em
                            >. Funcionam como sinais de alerta que indicam onde um requisito pode ser problemático.
                        </p>
                    </div>

                    <div class="flex flex-wrap gap-2">
                        @for (smell of requirementSmells; track smell.smell) {
                            <div class="flex items-center gap-2 px-3 py-2 rounded-lg" [class]="smell.bgClass">
                                <span class="text-base font-medium" [class]="smell.textClass">
                                    {{ smell.smell }}
                                </span>
                            </div>
                        }
                    </div>

                    <p
                        class="text-surface-600 dark:text-surface-400 text-base leading-relaxed
                               italic border-l-2 border-surface-300 dark:border-surface-600 pl-3"
                    >
                        Detectar esses problemas cedo ajuda a melhorar significativamente a qualidade do software ainda
                        nas fases iniciais do projeto.
                    </p>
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
                            O custo da qualidade ignorada
                        </p>
                        <p class="text-amber-900 dark:text-amber-200 text-base leading-relaxed">
                            Estudos mostram que corrigir um requisito mal definido após a entrega custa até
                            <strong>100 vezes mais</strong> do que corrigi-lo na fase de levantamento. Investir em
                            qualidade de requisitos é, acima de tudo, uma decisão econômica.
                        </p>
                    </div>
                </div>
            </div>
        </app-requirements-layout>
    `
})
export class UserStoryQuality {
    readonly qualityAttributes: QualityAttribute[] = [
        {
            icon: '💬',
            label: 'Claro',
            description: 'Qualquer pessoa do projeto deve entender o que está sendo pedido sem ambiguidade.'
        },
        {
            icon: '📦',
            label: 'Completo',
            description: 'Todas as informações necessárias para implementação estão presentes.'
        },
        {
            icon: '🧪',
            label: 'Verificável',
            description: 'É possível criar um teste ou critério objetivo para confirmar que foi atendido.'
        },
        {
            icon: '🔗',
            label: 'Consistente',
            description: 'Não contradiz outros requisitos do mesmo sistema.'
        },
        {
            icon: '🎯',
            label: 'Necessário',
            description: 'Representa uma real necessidade do negócio ou do usuário — não é opcional.'
        },
        {
            icon: '🔍',
            label: 'Sem ambiguidades',
            description: 'Possui apenas uma interpretação possível para todos os envolvidos.'
        }
    ];

    readonly requirementSmells: RequirementSmell[] = [
        {
            smell: 'Linguagem vaga',
            description: 'Termos imprecisos como "rápido" ou "fácil" sem definição mensurável.',
            bgClass: 'bg-rose-100 dark:bg-rose-900/30',
            textClass: 'text-rose-700 dark:text-rose-300'
        },
        {
            smell: 'Termos subjetivos',
            description: 'Expressões que variam conforme a perspectiva de quem lê.',
            bgClass: 'bg-orange-100 dark:bg-orange-900/30',
            textClass: 'text-orange-700 dark:text-orange-300'
        },
        {
            smell: 'Excesso de detalhes',
            description: 'Informações de implementação que pertencem ao design, não ao requisito.',
            bgClass: 'bg-amber-100 dark:bg-amber-900/30',
            textClass: 'text-amber-700 dark:text-amber-300'
        },
        {
            smell: 'Duplicações',
            description: 'O mesmo requisito descrito em dois lugares diferentes, com risco de divergência.',
            bgClass: 'bg-violet-100 dark:bg-violet-900/30',
            textClass: 'text-violet-700 dark:text-violet-300'
        },
        {
            smell: 'Informações incompletas',
            description: 'Requisito que omite casos de erro, exceções ou restrições importantes.',
            bgClass: 'bg-sky-100 dark:bg-sky-900/30',
            textClass: 'text-sky-700 dark:text-sky-300'
        }
    ];
}
