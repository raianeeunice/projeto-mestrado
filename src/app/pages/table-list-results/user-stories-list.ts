import { LayoutService } from '@/app/layout/service/layout.service';
import { AnalysisResult, INVEST_ORDER, INVEST_SUBTITLES } from '@/app/models/analysis.model';
import { CommonModule } from '@angular/common';
import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { AnalysisStateService } from '../service/analysis-state.service';
import { LgpdConsentService } from '../service/lgpd-consent.service';
import { StoryCardMobile } from './story-cardmobile';

function isApproved(item: AnalysisResult): boolean {
    return item.summary.overallScore >= 70;
}

function scoreHex(value: number): string {
    if (value >= 80) return '#22c55e';
    if (value >= 70) return '#f97316';
    return '#ef4444';
}

@Component({
    selector: 'app-user-stories-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputTextModule,
        IconFieldModule,
        InputIconModule,
        SelectModule,
        TooltipModule,
        PaginatorModule,
        StoryCardMobile,
        SkeletonModule
    ],
    styles: `
        .stories-card {
            display: flex;
            flex-direction: column;
            height: calc(100vh - 160px);
            min-height: 600px;
        }

        .stories-card--fluid {
            height: auto;
            min-height: 0;
            padding: 0;
        }

        .stories-table-wrapper {
            flex: 1;
            overflow: auto;
            min-height: 0;
        }

        .stories-paginator {
            flex-shrink: 0;
            border-top: 1px solid var(--p-surface-200);
        }

        :host ::ng-deep .dark .stories-paginator {
            border-top-color: var(--p-surface-700);
        }

        :host ::ng-deep .stories-table-wrapper .p-datatable,
        :host ::ng-deep .stories-table-wrapper .p-datatable-wrapper {
            height: 100%;
        }
    `,
    template: `
        <div class="card stories-card p-0" [class.stories-card--fluid]="isMobile()">
            <div class="flex items-start justify-between gap-3 p-6 pb-4">
                <div>
                    <div class="font-semibold text-xl mb-1">Histórias Avaliadas</div>
                    <p class="text-surface-500 dark:text-surface-400 text-base m-0">
                        {{ state.savedAnalyses().length }} histórias salvas · {{ approvedCount() }} aprovadas ·
                        {{ rejectedCount() }} reprovadas
                    </p>
                </div>
                <button
                    pButton
                    [label]="isMobile() ? '' : 'Nova análise'"
                    icon="pi pi-plus"
                    class="p-button-primary shrink-0"
                    [pTooltip]="isMobile() ? 'Nova análise' : ''"
                    (click)="newAnalyze()"
                ></button>
            </div>

            @if (consent.isGranted()) {
                <div
                    class="flex flex-col sm:flex-row gap-3 px-6 pb-4
                           border-b border-surface-200 dark:border-surface-700"
                >
                    <p-iconfield class="flex-1">
                        <p-inputicon><i class="pi pi-search"></i></p-inputicon>
                        <input
                            pInputText
                            type="text"
                            [ngModel]="searchTerm()"
                            (ngModelChange)="onSearchChange($event)"
                            placeholder="Buscar por ID, título ou narrativa…"
                            class="w-full"
                        />
                    </p-iconfield>

                    <p-select
                        [ngModel]="selectedStatus()"
                        (ngModelChange)="onStatusChange($event)"
                        [options]="statusOptions"
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Todos os status"
                        [showClear]="true"
                        [style]="{ minWidth: '170px' }"
                    />

                    @if (searchTerm() || selectedStatus() !== null) {
                        <button
                            pButton
                            label="Limpar"
                            icon="pi pi-times"
                            class="p-button-outlined p-button-secondary"
                            (click)="clearFilters()"
                        ></button>
                    }
                </div>

                <div class="stories-table-wrapper">
                    @if (isEmpty()) {
                        <!-- ===== Sem histórias salvas: vale para os dois modos ===== -->
                        <div class="flex flex-col items-center gap-3 text-surface-400 py-20 px-6 text-center">
                            <i class="pi pi-inbox text-4xl"></i>
                            <span class="text-base">Você ainda não tem histórias salvas.</span>
                            <button
                                pButton
                                label="Fazer nova análise"
                                class="p-button-text p-button-sm"
                                (click)="newAnalyze()"
                            ></button>
                        </div>
                    } @else if (isFilteredEmpty()) {
                        <!-- ===== Filtro sem retorno: vale para os dois modos ===== -->
                        <div class="flex flex-col items-center gap-3 text-surface-400 py-20 px-6 text-center">
                            <i class="pi pi-inbox text-4xl"></i>
                            <span class="text-base">Nenhuma história encontrada.</span>
                            <button
                                pButton
                                label="Limpar filtros"
                                class="p-button-text p-button-sm"
                                (click)="clearFilters()"
                            ></button>
                        </div>
                    } @else if (isMobile()) {
                        <div class="flex flex-col gap-3 p-4">
                            @if (state.savedLoading()) {
                                @for (_ of skeletonRows; track $index) {
                                    <div
                                        class="rounded-xl border border-surface-200 dark:border-surface-700
                                               p-4 flex flex-col gap-3"
                                    >
                                        <p-skeleton width="6rem" height="0.75rem" />
                                        <p-skeleton height="1rem" />
                                        <div class="grid grid-cols-3 gap-2">
                                            <p-skeleton height="1.5rem" />
                                            <p-skeleton height="1.5rem" />
                                            <p-skeleton height="1.5rem" />
                                        </div>
                                        <div class="flex items-center justify-between">
                                            <p-skeleton width="5rem" height="1rem" />
                                            <p-skeleton width="5rem" height="1.5rem" borderRadius="2rem" />
                                        </div>
                                    </div>
                                }
                            } @else {
                                @for (item of pagedItems(); track item.analysisId) {
                                    <app-story-card-mobile
                                        [item]="item"
                                        [narrative]="narrativeOf(item)"
                                        [criticalCriteria]="criticalCriteria(item)"
                                        [approved]="isApproved(item)"
                                        (view)="viewAnalysis($event)"
                                    />
                                }
                            }
                        </div>
                    } @else {
                        <table class="w-full border-collapse text-base">
                            <thead
                                class="sticky top-0 z-10 bg-surface-50 dark:bg-surface-800
                                       border-b border-surface-200 dark:border-surface-700"
                            >
                                <tr>
                                    <th
                                        class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 20rem"
                                    >
                                        ID
                                    </th>
                                    <th
                                        class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300"
                                    >
                                        Narrativa
                                    </th>
                                    <th
                                        class="px-4 py-3 text-left font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 5rem"
                                    >
                                        Salva em
                                    </th>
                                    <th
                                        class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 9rem"
                                    >
                                        INVEST
                                    </th>
                                    <th
                                        class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 9rem"
                                    >
                                        Critérios de Aceite
                                    </th>
                                    <th
                                        class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 9rem"
                                    >
                                        Geral
                                    </th>
                                    <th
                                        class="px-4 py-3 text-center font-semibold text-surface-600 dark:text-surface-300 whitespace-nowrap"
                                        style="width: 9rem"
                                    >
                                        Status
                                    </th>
                                    <th style="width: 6rem"></th>
                                </tr>
                            </thead>

                            <tbody>
                                @if (state.savedLoading()) {
                                    @for (_ of skeletonRows; track $index) {
                                        <tr class="border-b border-surface-100 dark:border-surface-700">
                                            <td class="px-4 py-3"><p-skeleton width="4rem" height="1rem" /></td>
                                            <td class="px-4 py-3"><p-skeleton height="1rem" /></td>
                                            <td class="px-4 py-3"><p-skeleton width="5rem" height="1rem" /></td>
                                            <td class="px-4 py-3 text-center">
                                                <p-skeleton width="3rem" height="1rem" class="mx-auto" />
                                            </td>
                                            <td class="px-4 py-3 text-center">
                                                <p-skeleton width="3rem" height="1rem" class="mx-auto" />
                                            </td>
                                            <td class="px-4 py-3 text-center">
                                                <p-skeleton
                                                    width="2.5rem"
                                                    height="2.5rem"
                                                    shape="circle"
                                                    class="mx-auto"
                                                />
                                            </td>
                                            <td class="px-4 py-3 text-center">
                                                <p-skeleton
                                                    width="5rem"
                                                    height="1.5rem"
                                                    borderRadius="2rem"
                                                    class="mx-auto"
                                                />
                                            </td>
                                            <td></td>
                                        </tr>
                                    }
                                } @else {
                                    @for (item of pagedItems(); track item.analysisId) {
                                        <tr
                                            class="border-b border-surface-100 dark:border-surface-700
                                                   hover:bg-surface-50 dark:hover:bg-surface-800/50
                                                   transition-colors duration-100"
                                        >
                                            <td class="px-4 py-3">
                                                <span class="font-mono text-base font-semibold text-primary-500">
                                                    {{ item.analysisId }}
                                                </span>
                                            </td>

                                            <td class="px-4 py-3">
                                                <div class="flex flex-col gap-1.5">
                                                    <span
                                                        class="text-base text-surface-800 dark:text-surface-100 leading-snug"
                                                    >
                                                        {{ narrativeOf(item) }}
                                                    </span>
                                                    @if (criticalCriteria(item).length > 0) {
                                                        <div class="flex flex-wrap gap-1">
                                                            @for (c of criticalCriteria(item); track c) {
                                                                <span
                                                                    class="text-[10px] font-semibold px-1.5 py-0.5 rounded
                                                                           bg-red-50 dark:bg-red-900/20
                                                                           text-red-600 dark:text-red-400"
                                                                    [pTooltip]="c + ' abaixo do esperado'"
                                                                    tooltipPosition="top"
                                                                    >⚠ {{ c }}</span
                                                                >
                                                            }
                                                        </div>
                                                    }
                                                </div>
                                            </td>

                                            <td class="px-4 py-3">
                                                <span
                                                    class="text-base text-surface-500 dark:text-surface-400 whitespace-nowrap"
                                                >
                                                    {{ item.metadata.createdAt | date: 'dd/MM/yyyy' }}
                                                </span>
                                            </td>

                                            <td class="px-4 py-3">
                                                <div class="flex flex-col items-center gap-1">
                                                    <span
                                                        class="text-base font-bold"
                                                        [style.color]="scoreHex(item.summary.investScore)"
                                                    >
                                                        {{ item.summary.investScore }}%
                                                    </span>
                                                    <div
                                                        class="w-14 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden"
                                                    >
                                                        <div
                                                            class="h-full rounded-full"
                                                            [style.width.%]="item.summary.investScore"
                                                            [style.background-color]="
                                                                scoreHex(item.summary.investScore)
                                                            "
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td class="px-4 py-3">
                                                <div class="flex flex-col items-center gap-1">
                                                    <span
                                                        class="text-base font-bold"
                                                        [style.color]="scoreHex(item.summary.acceptanceCriteriaScore)"
                                                    >
                                                        {{ item.summary.acceptanceCriteriaScore }}%
                                                    </span>
                                                    <div
                                                        class="w-14 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden"
                                                    >
                                                        <div
                                                            class="h-full rounded-full"
                                                            [style.width.%]="item.summary.acceptanceCriteriaScore"
                                                            [style.background-color]="
                                                                scoreHex(item.summary.acceptanceCriteriaScore)
                                                            "
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td class="px-4 py-3 text-center">
                                                <span
                                                    class="inline-flex items-center justify-center
                                                           w-10 h-10 rounded-full text-base font-black border-2"
                                                    [style.border-color]="scoreHex(item.summary.overallScore)"
                                                    [style.color]="scoreHex(item.summary.overallScore)"
                                                >
                                                    {{ item.summary.overallScore }}
                                                </span>
                                            </td>

                                            <td class="px-4 py-3 text-center">
                                                @if (isApproved(item)) {
                                                    <span
                                                        class="inline-flex items-center gap-1 text-base font-semibold
                                                               px-2.5 py-1 rounded-full
                                                               bg-green-50 dark:bg-green-900/20
                                                               text-green-700 dark:text-green-400"
                                                    >
                                                        <i class="pi pi-check text-[10px]"></i> Aprovada
                                                    </span>
                                                } @else {
                                                    <span
                                                        class="inline-flex items-center gap-1 text-base font-semibold
                                                               px-2.5 py-1 rounded-full
                                                               bg-red-50 dark:bg-red-900/20
                                                               text-red-700 dark:text-red-400"
                                                    >
                                                        <i class="pi pi-times text-[10px]"></i> Reprovada
                                                    </span>
                                                }
                                            </td>

                                            <td class="px-4 py-3 text-center">
                                                <button
                                                    pButton
                                                    (click)="viewAnalysis(item)"
                                                    icon="pi pi-eye"
                                                    class="p-button-text p-button-sm p-button-secondary"
                                                    pTooltip="Ver detalhes"
                                                    tooltipPosition="left"
                                                ></button>
                                            </td>
                                        </tr>
                                    }
                                }
                            </tbody>
                        </table>
                    }
                </div>

                @if (showPaginator()) {
                    <div class="stories-paginator px-4 py-2">
                        <p-paginator
                            [rows]="pageSize()"
                            [totalRecords]="filteredItems().length"
                            [first]="first()"
                            [rowsPerPageOptions]="rowsPerPageOptions()"
                            (onPageChange)="onPageChange($event)"
                            [showCurrentPageReport]="!isMobile()"
                            [showFirstLastIcon]="!isMobile()"
                            currentPageReportTemplate="Exibindo {first}–{last} de {totalRecords} histórias"
                        />
                    </div>
                }
            } @else {
                <div class="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-center px-6">
                    <span class="text-5xl">🔒</span>
                    <p class="text-lg font-semibold text-surface-700 dark:text-surface-300">
                        Histórico de análises indisponível
                    </p>
                    <p class="text-base text-surface-400 dark:text-surface-500 max-w-sm">
                        Você optou por não salvar os dados das suas análises. O histórico só fica disponível quando esse
                        salvamento é autorizado — a decisão é pedida a cada nova análise.
                    </p>
                    <button pButton label="Fazer nova análise" icon="pi pi-plus" (click)="newAnalyze()"></button>
                </div>
            }
        </div>
    `
})
export class UserStoriesList {
    protected readonly state = inject(AnalysisStateService);
    protected readonly consent = inject(LgpdConsentService);
    private readonly router = inject(Router);
    protected readonly layoutService = inject(LayoutService);

    readonly skeletonRows = Array(6);

    readonly statusOptions = [
        { label: 'Aprovadas', value: 'approved' },
        { label: 'Reprovadas', value: 'rejected' }
    ];

    readonly pageSize = signal(10);
    readonly first = signal(0);
    readonly searchTerm = signal('');
    readonly selectedStatus = signal<string | null>(null);

    readonly isMobile = signal(this.layoutService.isMobile());

    @HostListener('window:resize')
    onWindowResize(): void {
        this.isMobile.set(this.layoutService.isMobile());
    }

    readonly rowsPerPageOptions = computed<number[] | undefined>(() => (this.isMobile() ? undefined : [10, 20, 50]));

    filteredItems = computed(() => {
        const term = this.searchTerm().trim().toLowerCase();
        const status = this.selectedStatus();

        return this.state.savedAnalyses().filter((item) => {
            const matchesSearch =
                !term ||
                item.analysisId?.toLowerCase().includes(term) ||
                this.narrativeOf(item).toLowerCase().includes(term);

            const matchesStatus = !status || (status === 'approved' ? isApproved(item) : !isApproved(item));

            return matchesSearch && matchesStatus;
        });
    });

    pagedItems = computed(() => {
        const items = this.filteredItems();
        return items.slice(this.first(), this.first() + this.pageSize());
    });

    readonly isEmpty = computed(() => !this.state.savedLoading() && this.state.savedAnalyses().length === 0);
    readonly isFilteredEmpty = computed(() => !this.state.savedLoading() && this.filteredItems().length === 0);
    readonly showPaginator = computed(() => !this.isEmpty() && !this.isFilteredEmpty());

    approvedCount = computed(() => this.state.savedAnalyses().filter((i) => isApproved(i)).length);
    rejectedCount = computed(() => this.state.savedAnalyses().filter((i) => !isApproved(i)).length);

    readonly isApproved = isApproved;
    readonly scoreHex = scoreHex;

    narrativeOf(item: AnalysisResult): string {
        return item.title ?? item.userStory?.original?.narrative ?? 'Resultado da análise';
    }

    criticalCriteria(item: AnalysisResult): string[] {
        return INVEST_ORDER.filter((key) => item.investAnalysis[key].status !== 'pass').map(
            (key) => INVEST_SUBTITLES[key]
        );
    }

    onSearchChange(value: string): void {
        this.searchTerm.set(value);
        this.first.set(0);
    }

    onStatusChange(value: string | null): void {
        this.selectedStatus.set(value);
        this.first.set(0);
    }

    onPageChange(event: PaginatorState): void {
        this.first.set(event.first ?? 0);
        if (event.rows) this.pageSize.set(event.rows);
    }

    clearFilters(): void {
        this.searchTerm.set('');
        this.selectedStatus.set(null);
        this.first.set(0);
    }

    newAnalyze(): void {
        this.router.navigate(['/analyze-user-story']);
    }

    viewAnalysis(row: AnalysisResult): void {
        this.state.set(row);
        this.router.navigate(['/analysis', row.analysisId]);
    }
}
