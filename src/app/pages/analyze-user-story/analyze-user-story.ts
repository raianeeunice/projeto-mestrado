import { ConsentStatus } from '@/app/models/lgpd-consent.model';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { DividerModule } from 'primeng/divider';
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { LgpdConsentModalComponent } from '../lgpd/lgpd-consent-modal.component';
import { LgpdConsentService } from '../service/lgpd-consent.service';
import { SessionService } from '../service/session.service';

interface AcceptanceCriterion {
    id: string;
    texto: string;
}

interface StoryForm {
    titulo: string;
    papel: string;
    objetivo: string;
    beneficio: string;
}

interface OptionsForm {
    avaliarInvest: boolean;
    avaliarCriteriosAceite: boolean;
    gerarSugestaoMelhoria: boolean;
    idioma: string;
    nivelRigor: string;
}

interface ContextForm {
    dominio: string;
    glossario: string[];
}

@Component({
    selector: 'app-analyze-user-story',
    standalone: true,
    imports: [
        FormsModule,
        FluidModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        ButtonModule,
        DividerModule,
        ToggleSwitchModule,
        TooltipModule,
        ChipModule,
        LgpdConsentModalComponent
    ],
    templateUrl: './analyze-user-story.html',
    styleUrl: './analyze-user-story.scss'
})
export class AnalyzeUserStory {
    // ── Estado do formulário ──────────────────────────────────

    story: StoryForm = {
        titulo: '',
        papel: '',
        objetivo: '',
        beneficio: ''
    };

    acceptanceCriteria = signal<AcceptanceCriterion[]>([]);

    options: OptionsForm = {
        avaliarInvest: true,
        avaliarCriteriosAceite: true,
        gerarSugestaoMelhoria: true,
        idioma: 'pt-BR',
        nivelRigor: 'alto'
    };

    context: ContextForm = {
        dominio: '',
        glossario: []
    };

    glossarioInput = '';

    // ── Consentimento LGPD ─────────────────────────────────────

    /** Controla a exibição da modal de consentimento (aparece só no 1º clique de análise) */
    readonly showConsentModal = signal(false);

    private readonly consent = inject(LgpdConsentService);

    // ── Opções dos selects ────────────────────────────────────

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

    // ── Computed ──────────────────────────────────────────────

    narrativaPreview = computed(() => {
        const { papel, objetivo, beneficio } = this.story;
        if (!papel && !objetivo && !beneficio) return '';
        const parts: string[] = [];
        if (papel) parts.push(`Como ${papel},`);
        if (objetivo) parts.push(`eu quero ${objetivo},`);
        if (beneficio) parts.push(`para ${beneficio}.`);
        return parts.join(' ');
    });

    private readonly session = inject(SessionService);

    isFormValid(): boolean {
        return !!(
            this.story.titulo.trim() &&
            this.story.papel.trim() &&
            this.story.objetivo.trim() &&
            this.story.beneficio.trim()
        );
    }

    // ── Critérios de aceite ───────────────────────────────────

    addCriterion(): void {
        this.acceptanceCriteria.update((list) => [...list, { id: crypto.randomUUID(), texto: '' }]);
    }

    removeCriterion(id: string): void {
        this.acceptanceCriteria.update((list) => list.filter((c) => c.id !== id));
    }

    // ── Glossário ─────────────────────────────────────────────

    addGlossarioTerm(): void {
        const term = this.glossarioInput.trim();
        if (term && !this.context.glossario.includes(term)) {
            this.context.glossario = [...this.context.glossario, term];
        }
        this.glossarioInput = '';
    }

    removeGlossarioTerm(term: string): void {
        this.context.glossario = this.context.glossario.filter((t) => t !== term);
    }

    // ── Submit ────────────────────────────────────────────────

    submit(): void {
        // No primeiro clique em "Analisar", o usuário ainda não decidiu sobre o
        // salvamento de dados: pedimos o consentimento antes de prosseguir.
        if (!this.consent.hasDecided()) {
            this.showConsentModal.set(true);
            return;
        }
        this.runAnalysis();
    }

    /** Chamado quando a modal de consentimento emite a decisão do usuário */
    onConsentDecision(decision: ConsentStatus): void {
        this.showConsentModal.set(false);
        if (decision === 'granted') {
            this.consent.grant();
        } else {
            this.consent.decline();
        }
        this.runAnalysis();
    }

    private runAnalysis(): void {
        const narrativa = [
            `Como ${this.story.papel},`,
            `eu quero ${this.story.objetivo},`,
            `para ${this.story.beneficio}.`
        ].join(' ');

        const payload = {
            story: {
                id: crypto.randomUUID(),
                titulo: this.story.titulo,
                papel: this.story.papel,
                objetivo: this.story.objetivo,
                beneficio: this.story.beneficio,
                narrativa
            },
            acceptanceCriteria: this.acceptanceCriteria().filter((c) => c.texto.trim()),
            options: { ...this.options },
            context: {
                dominio: this.context.dominio,
                glossario: [...this.context.glossario]
            }
        };

        console.log('[AnalyzeUserStory] payload:', payload);
        // TODO: injetar e chamar o serviço HTTP aqui
        // Exemplo com chamada HTTP:
        //
        // this.http.post<AnalysisResult>('/api/analyze', payload).subscribe({
        //     next: result => {
        //         this.analysisState.set(result);                      // salva no cache
        //         this.session.registerAnalysisCompleted(result.analysisId); // navega + incrementa contador
        //     },
        //     error: err => console.error(err),
        // });
        //
        // IMPORTANTE (LGPD): o backend só deve persistir { id, titulo, resultado }
        // se this.consent.isGranted() for true. Se o usuário recusou, envie apenas
        // a análise necessária para exibir o resultado nesta sessão, sem gravá-la.

        // ── Simulação para desenvolvimento ──────────────────────────────
        const mockId = `US-${String(Date.now()).slice(-4)}`;
        this.session.registerAnalysisCompleted(mockId);
        // ────────────────────────────────────────────────────────────────
    }

    // ── Reset ─────────────────────────────────────────────────

    reset(): void {
        this.story = { titulo: '', papel: '', objetivo: '', beneficio: '' };
        this.acceptanceCriteria.set([]);
        this.context = { dominio: '', glossario: [] };
        this.glossarioInput = '';
        this.options = {
            avaliarInvest: true,
            avaliarCriteriosAceite: true,
            gerarSugestaoMelhoria: true,
            idioma: 'pt-BR',
            nivelRigor: 'alto'
        };
    }
}
