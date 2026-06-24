import { Component, computed, signal } from '@angular/core';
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
    imports: [FormsModule, FluidModule, InputTextModule, TextareaModule, SelectModule, ButtonModule, DividerModule, ToggleSwitchModule, TooltipModule, ChipModule],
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

    isFormValid(): boolean {
        return !!(this.story.titulo.trim() && this.story.papel.trim() && this.story.objetivo.trim() && this.story.beneficio.trim());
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
        const narrativa = [`Como ${this.story.papel},`, `eu quero ${this.story.objetivo},`, `para ${this.story.beneficio}.`].join(' ');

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
