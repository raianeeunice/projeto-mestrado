import {
    AnalysisResult,
    AnalyzeUserStoryRequest,
    UserStoryAcceptanceCriterionInput
} from '@/app/models/analysis.model';
import { ConsentStatus } from '@/app/models/lgpd-consent.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { DividerModule } from 'primeng/divider';
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { AnalysisStateService } from '../service/analysis-state.service';
import { LgpdConsentService } from '../service/lgpd-consent.service';
import { SessionService } from '../service/session.service';

const STRICTNESS_MAP: Record<string, 'low' | 'medium' | 'high'> = {
    baixo: 'low',
    medio: 'medium',
    alto: 'high'
};

interface AcceptanceCriterion {
    id: string;
    texto: string;
}

interface StoryForm {
    titulo: string;
    papel: string;
    objetivo: string;
    beneficio: string;
    narrativaLivre: string;
}

interface OptionsForm {
    idioma: string;
    nivelRigor: string;
}

interface ContextForm {
    dominio: string;
    glossario: string[];
}

const DEFAULT_OPTIONS: OptionsForm = {
    idioma: 'pt-BR',
    nivelRigor: 'alto'
};

@Component({
    selector: 'app-analyze-user-story',
    standalone: true,
    imports: [
        FormsModule,
        FluidModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        SelectButtonModule,
        ButtonModule,
        DividerModule,
        TooltipModule,
        ChipModule
    ],
    templateUrl: './analyze-user-story.html',
    styleUrl: './analyze-user-story.scss'
})
export class AnalyzeUserStory {
    private readonly state = inject(AnalysisStateService);
    private readonly session = inject(SessionService);
    private readonly consent = inject(LgpdConsentService);
    private readonly router = inject(Router);

    story: StoryForm = {
        titulo: '',
        papel: '',
        objetivo: '',
        beneficio: '',
        narrativaLivre: ''
    };

    readonly narrativeMode = signal<'estruturada' | 'livre'>('estruturada');

    readonly narrativeModes = [
        { label: 'Estruturada', value: 'estruturada' },
        { label: 'Texto livre', value: 'livre' }
    ];

    acceptanceCriteria = signal<AcceptanceCriterion[]>([]);

    options: OptionsForm = { ...DEFAULT_OPTIONS };

    context: ContextForm = {
        dominio: '',
        glossario: []
    };

    submitting = signal<boolean>(false);
    errorMessage = signal<string>('');

    glossarioInput = '';

    readonly showConsentModal = signal(false);

    private pendingSubmit = false;

    readonly niveisRigor = [
        { label: 'Baixo — permissivo, foco em pontos críticos', value: 'baixo' },
        { label: 'Médio — equilibrado entre rigor e pragmatismo', value: 'medio' },
        { label: 'Alto — exigente, avaliação completa', value: 'alto' }
    ];

    readonly idiomas = [
        { label: 'Português (Brasil)', value: 'pt-BR' },
        { label: 'English', value: 'en-US' },
        { label: 'Español', value: 'es-ES' }
    ];

    narrativaPreview(): string {
        const { papel, objetivo, beneficio } = this.story;
        if (!papel && !objetivo && !beneficio) return '';
        const parts: string[] = [];
        if (papel) parts.push(`Como ${papel},`);
        if (objetivo) parts.push(`eu quero ${objetivo},`);
        if (beneficio) parts.push(`para ${beneficio}.`);
        return parts.join(' ');
    }

    isFormValid(): boolean {
        if (!this.story.titulo.trim()) return false;

        return this.narrativeMode() === 'livre'
            ? !!this.story.narrativaLivre.trim()
            : !!(this.story.papel.trim() && this.story.objetivo.trim() && this.story.beneficio.trim());
    }

    addCriterion(): void {
        if (this.submitting()) return;
        this.acceptanceCriteria.update((list) => [...list, { id: crypto.randomUUID(), texto: '' }]);
    }

    removeCriterion(id: string): void {
        if (this.submitting()) return;
        this.acceptanceCriteria.update((list) => list.filter((c) => c.id !== id));
    }

    addGlossarioTerm(): void {
        if (this.submitting()) return;
        const term = this.glossarioInput.trim();
        if (term && !this.context.glossario.includes(term)) {
            this.context.glossario = [...this.context.glossario, term];
        }
        this.glossarioInput = '';
    }

    removeGlossarioTerm(term: string): void {
        if (this.submitting()) return;
        this.context.glossario = this.context.glossario.filter((t) => t !== term);
    }

    async submit(): Promise<void> {
        if (this.submitting()) return;
        if (!this.isFormValid()) return;

        if (!this.consent.hasDecided()) {
            this.pendingSubmit = true;
            this.showConsentModal.set(true);
            return;
        }

        await this.runAnalysis();
    }

    async onConsentDecision(decision: ConsentStatus): Promise<void> {
        this.showConsentModal.set(false);

        if (decision === 'granted') {
            await this.consent.grant();
        } else {
            await this.consent.decline();
        }

        if (this.pendingSubmit) {
            this.pendingSubmit = false;
            await this.runAnalysis();
        }
    }

    private buildPayload(): { payload: AnalyzeUserStoryRequest } {
        const narrativa =
            this.narrativeMode() === 'livre'
                ? this.story.narrativaLivre.trim()
                : `Como ${this.story.papel}, eu quero ${this.story.objetivo}, para ${this.story.beneficio}.`;

        const acceptanceCriteria: UserStoryAcceptanceCriterionInput[] = this.acceptanceCriteria()
            .filter((c) => c.texto.trim())
            .map((c) => ({ id: c.id, text: c.texto }));

        const payload: AnalyzeUserStoryRequest = {
            userStory: {
                id: crypto.randomUUID(),
                title: this.story.titulo,
                narrative: narrativa,
                acceptanceCriteria
            },
            context: {
                domain: this.context.dominio || undefined,
                glossary: this.context.glossario.length ? [...this.context.glossario] : undefined
            },
            options: {
                language: this.options.idioma,
                strictness: STRICTNESS_MAP[this.options.nivelRigor] ?? 'high',
                includeInvest: true,
                includeAcceptanceCriteriaAnalysis: acceptanceCriteria.length > 0,
                includeRewrite: true
            }
        };

        return { payload };
    }

    private async runAnalysis(): Promise<void> {
        const { payload } = this.buildPayload();

        this.submitting.set(true);
        this.errorMessage.set('');

        let stage: 'analyze' | 'save' | 'session' | 'navigate' = 'analyze';

        try {
            const result: AnalysisResult = await this.state.analyze(payload);

            stage = 'save';
            await this.state.saveIfConsented(result, this.story.titulo);

            stage = 'session';
            await this.session.registerAnalysisCompleted(result.analysisId);

            stage = 'navigate';
            await this.router.navigateByUrl(`/analysis/${result.analysisId}`);
        } catch (err) {
            console.error(`[AnalyzeUserStory] submit error at stage "${stage}":`, err);

            if (err instanceof HttpErrorResponse) {
                console.error('[AnalyzeUserStory] status:', err.status, '| ok:', err.ok, '| error:', err.error);

                if (err.status === 200) {
                    this.errorMessage.set(
                        'A API respondeu, mas o conteúdo veio inválido (provável corte de conexão por causa da ' +
                            'demora). Veja o console para detalhes e tente novamente.'
                    );
                } else if (err.status === 0) {
                    this.errorMessage.set('Não foi possível conectar à API. Verifique sua conexão e tente novamente.');
                } else {
                    this.errorMessage.set(`A API retornou um erro (status ${err.status}). Tente novamente.`);
                }
            } else if (this.isFirebaseError(err)) {
                console.error('[AnalyzeUserStory] Firebase error code:', err.code);
                this.errorMessage.set(
                    stage === 'save'
                        ? 'A análise foi concluída, mas não foi possível salvá-la (permissão negada no Firebase).'
                        : 'Erro ao salvar dados de sessão no Firebase (permissão negada). A análise em si foi concluída.'
                );
            } else {
                this.errorMessage.set('Não foi possível concluir a análise. Tente novamente.');
            }
        } finally {
            this.submitting.set(false);
        }
    }

    private isFirebaseError(err: unknown): err is { code: string; message: string } {
        return typeof err === 'object' && err !== null && 'code' in err && typeof (err as any).code === 'string';
    }

    reset(): void {
        if (this.submitting()) return;
        this.story = { titulo: '', papel: '', objetivo: '', beneficio: '', narrativaLivre: '' };
        this.narrativeMode.set('estruturada');
        this.acceptanceCriteria.set([]);
        this.context = { dominio: '', glossario: [] };
        this.glossarioInput = '';
        this.options = { ...DEFAULT_OPTIONS };
    }
}
