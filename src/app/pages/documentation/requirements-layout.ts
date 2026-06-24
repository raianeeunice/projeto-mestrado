import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';

export interface RequirementsStep {
    label: string;
    path: string;
    shortLabel: string;
}

@Component({
    selector: 'app-requirements-layout',
    standalone: true,
    imports: [RouterModule],
    template: `
        <nav
            class="shrink-0
                        bg-white dark:bg-surface-800
                        border-b border-surface-200 dark:border-surface-700
                        px-6 py-3"
        >
            <!-- Mobile: contador + barra de progresso -->
            <div class="flex items-center justify-between gap-4 md:hidden">
                <span class="font-mono text-sm text-primary-500 tracking-widest uppercase shrink-0"> {{ currentIndex + 1 }} / {{ steps.length }} </span>
                <span class="text-sm font-medium text-surface-700 dark:text-surface-200 truncate">
                    {{ currentStep?.label }}
                </span>
                <div class="w-16 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden shrink-0">
                    <div class="h-full bg-primary-500 rounded-full transition-all duration-500" [style.width.%]="progressPercent"></div>
                </div>
            </div>

            <!-- Desktop: rail completo -->
            <div class="hidden md:flex items-center gap-1 overflow-x-auto" style="scrollbar-width: none;">
                @for (step of steps; track step.path; let i = $index) {
                    <button
                        type="button"
                        (click)="navigateTo(i)"
                        class="flex items-center gap-2 px-2 py-1.5 rounded-md
                                   transition-colors duration-200 whitespace-nowrap group"
                        [class.text-primary-500]="i === currentIndex"
                        [class.text-surface-500]="i !== currentIndex && i < currentIndex"
                        [class.hover:text-primary-600]="i !== currentIndex && i < currentIndex"
                        [class.text-surface-300]="i > currentIndex"
                        [class.dark:text-surface-600]="i > currentIndex"
                        [class.cursor-default]="i > currentIndex"
                        [class.pointer-events-none]="i > currentIndex"
                        [attr.aria-current]="i === currentIndex ? 'step' : null"
                    >
                        <span
                            class="w-6 h-6 rounded flex items-center justify-center
                                       text-sm font-mono font-bold shrink-0
                                       transition-colors duration-200"
                            [class.bg-primary-500]="i === currentIndex"
                            [class.text-white]="i === currentIndex"
                            [class.bg-surface-200]="i !== currentIndex && i < currentIndex"
                            [class.dark:bg-surface-700]="i !== currentIndex && i < currentIndex"
                            [class.text-surface-500]="i !== currentIndex && i < currentIndex"
                            [class.group-hover:bg-primary-100]="i !== currentIndex && i < currentIndex"
                            [class.group-hover:text-primary-600]="i !== currentIndex && i < currentIndex"
                            [class.bg-surface-100]="i > currentIndex"
                            [class.dark:bg-surface-800]="i > currentIndex"
                            [class.text-surface-300]="i > currentIndex"
                            [class.dark:text-surface-600]="i > currentIndex"
                        >
                            {{ i + 1 }}
                        </span>

                        <span class="text-sm font-medium">{{ step.shortLabel }}</span>
                    </button>

                    @if (i < steps.length - 1) {
                        <div class="w-4 h-px shrink-0 transition-colors duration-300" [class.bg-primary-300]="i < currentIndex" [class.bg-surface-300]="i >= currentIndex" [class.dark:bg-surface-600]="i >= currentIndex"></div>
                    }
                }
            </div>
        </nav>

        <!-- ── Área de conteúdo com scroll ────────────────────── -->
        <main class="flex-1 overflow-y-auto">
            <div class="max-w-4xl mx-auto px-6 pt-10 pb-6">
                <!-- Eyebrow -->
                <div class="flex items-center gap-3 mb-6">
                    <span class="font-mono text-sm text-primary-500 tracking-[0.2em] uppercase shrink-0"> {{ pad(currentIndex + 1) }} — {{ pad(steps.length) }} </span>
                    <div class="h-px flex-1 bg-gradient-to-r from-primary-400/40 to-transparent"></div>
                </div>

                <!-- Conteúdo da página filha -->
                <ng-content></ng-content>
            </div>
        </main>

        <!-- ── Navigator inferior ─────────────────────────────── -->
        <div
            class="shrink-0
                        bg-white dark:bg-surface-800
                        border-t border-surface-200 dark:border-surface-700"
        >
            <!-- Barra de progresso -->
            <div class="h-0.5 bg-surface-200 dark:bg-surface-700">
                <div class="h-full bg-primary-500 transition-all duration-500 ease-out" [style.width.%]="progressPercent"></div>
            </div>

            <div class="max-w-4xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
                <!-- Botão Anterior -->
                <button
                    type="button"
                    (click)="prev()"
                    [disabled]="currentIndex === 0"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border text-base font-medium
                               transition-colors duration-200
                               disabled:opacity-30 disabled:cursor-not-allowed"
                    [class.border-surface-300]="currentIndex > 0"
                    [class.dark:border-surface-600]="currentIndex > 0"
                    [class.text-surface-500]="currentIndex > 0"
                    [class.hover:border-primary-400]="currentIndex > 0"
                    [class.hover:text-primary-500]="currentIndex > 0"
                    [class.hover:bg-primary-50]="currentIndex > 0"
                    [class.border-surface-200]="currentIndex === 0"
                    [class.text-surface-300]="currentIndex === 0"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M10 12L6 8l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="hidden sm:inline">
                        {{ prevStep ? prevStep.shortLabel : 'Anterior' }}
                    </span>
                    <span class="sm:hidden">Anterior</span>
                </button>

                <!-- Dots -->
                <div class="flex items-center gap-1.5" role="tablist" aria-label="Passos">
                    @for (step of steps; track step.path; let i = $index) {
                        <button
                            type="button"
                            role="tab"
                            (click)="navigateTo(i)"
                            [attr.aria-selected]="i === currentIndex"
                            [attr.aria-label]="step.label"
                            [title]="step.label"
                            class="rounded-full transition-all duration-300"
                            [class.w-6]="i === currentIndex"
                            [class.h-3]="i === currentIndex"
                            [class.bg-primary-500]="i === currentIndex"
                            [class.w-2]="i !== currentIndex"
                            [class.h-2]="i !== currentIndex"
                            [class.bg-surface-400]="i !== currentIndex && i < currentIndex"
                            [class.hover:bg-primary-400]="i !== currentIndex && i < currentIndex"
                            [class.bg-surface-300]="i > currentIndex"
                            [class.dark:bg-surface-600]="i > currentIndex"
                        ></button>
                    }
                </div>

                <!-- Botão Próximo -->
                <button
                    type="button"
                    (click)="next()"
                    [disabled]="currentIndex === steps.length - 1"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border text-base font-medium
                               transition-colors duration-200
                               disabled:opacity-30 disabled:cursor-not-allowed"
                    [class.border-primary-400]="currentIndex < steps.length - 1"
                    [class.text-primary-500]="currentIndex < steps.length - 1"
                    [class.bg-primary-50]="currentIndex < steps.length - 1"
                    [class.dark:bg-primary-900/20]="currentIndex < steps.length - 1"
                    [class.hover:bg-primary-100]="currentIndex < steps.length - 1"
                    [class.hover:border-primary-500]="currentIndex < steps.length - 1"
                    [class.border-surface-200]="currentIndex === steps.length - 1"
                    [class.text-surface-300]="currentIndex === steps.length - 1"
                >
                    <span class="hidden sm:inline">
                        {{ nextStep ? nextStep.shortLabel : 'Próximo' }}
                    </span>
                    <span class="sm:hidden">Próximo</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </button>
            </div>
        </div>
    `,
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                height: 100%;
                overflow: hidden;
            }
        `
    ]
})
export class RequirementsLayout implements OnInit, OnDestroy {
    readonly steps: RequirementsStep[] = [
        { label: 'Introdução', shortLabel: 'Introdução', path: 'introduction' },
        { label: 'Requisitos de Software', shortLabel: 'Requisitos', path: 'software-requirements' },
        { label: 'Histórias de Usuário', shortLabel: 'User Story', path: 'user-story' },
        { label: 'Princípio INVEST', shortLabel: 'INVEST', path: 'invest' },
        { label: 'BDD', shortLabel: 'BDD', path: 'bdd' },
        { label: 'Qualidade', shortLabel: 'Qualidade', path: 'quality' },
        { label: 'Checklist BDD', shortLabel: 'Checklist', path: 'checklist' },
        { label: 'Conclusão', shortLabel: 'Conclusão', path: 'conclusion' }
    ];

    currentIndex = 0;

    private routerSub!: Subscription;

    constructor(private router: Router) {}

    ngOnInit(): void {
        this.syncIndexFromRouter();
        this.routerSub = this.router.events.subscribe(() => this.syncIndexFromRouter());
    }

    ngOnDestroy(): void {
        this.routerSub?.unsubscribe();
    }

    private syncIndexFromRouter(): void {
        const url = this.router.url;
        const idx = this.steps.findIndex((s) => url.includes(s.path));
        this.currentIndex = idx >= 0 ? idx : 0;
    }

    pad(n: number): string {
        return String(n).padStart(2, '0');
    }

    get currentStep(): RequirementsStep | undefined {
        return this.steps[this.currentIndex];
    }

    get prevStep(): RequirementsStep | undefined {
        return this.currentIndex > 0 ? this.steps[this.currentIndex - 1] : undefined;
    }

    get nextStep(): RequirementsStep | undefined {
        return this.currentIndex < this.steps.length - 1 ? this.steps[this.currentIndex + 1] : undefined;
    }

    get progressPercent(): number {
        return (this.currentIndex / (this.steps.length - 1)) * 100;
    }

    navigateTo(index: number): void {
        if (index > this.currentIndex) return;
        this.currentIndex = index;
        this.router.navigate(['/documentation', this.steps[index].path]);
    }

    prev(): void {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.router.navigate(['/documentation', this.steps[this.currentIndex].path]);
        }
    }

    next(): void {
        if (this.currentIndex < this.steps.length - 1) {
            this.currentIndex++;
            this.router.navigate(['/documentation', this.steps[this.currentIndex].path]);
        }
    }
}
