import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PostUsageData } from '@/app/models/post-usage.model';

const STORAGE_KEY_SESSION    = 'usq_session_v1';
const STORAGE_KEY_POST_USAGE = 'usq_post_usage_v1';
const ANALYSES_THRESHOLD     = 5; // quantas análises disparam o questionário

interface SessionData {
    analysesCompleted: number;
    postUsageShown:    boolean;
    postUsageDone:     boolean;
}

@Injectable({ providedIn: 'root' })
export class SessionService {

    private readonly router = inject(Router);

    // ── Estado persistido ─────────────────────────────────────────────

    private readonly _session = signal<SessionData>(this.loadSession());
    private readonly _postUsageDone = signal<boolean>(this.loadPostUsageDone());

    readonly analysesCompleted = computed(() => this._session().analysesCompleted);
    readonly postUsageDone     = computed(() => this._postUsageDone());

    /**
     * true quando o usuário atingiu o limiar e ainda não completou
     * o questionário pós-uso — usado pelo AppLayout para exibir o modal.
     */
    readonly shouldShowPostUsage = computed(() => {
        const s = this._session();
        return s.analysesCompleted >= ANALYSES_THRESHOLD
            && !s.postUsageShown
            && !this._postUsageDone();
    });

    // ── Ações ─────────────────────────────────────────────────────────

    /**
     * Chamado logo após receber o resultado de uma análise.
     * Navega para a tela de resultado e incrementa o contador.
     */
    registerAnalysisCompleted(analysisId: string): void {
        this._session.update(s => {
            const updated: SessionData = {
                ...s,
                analysesCompleted: s.analysesCompleted + 1,
            };
            this.persist(updated);
            return updated;
        });
        this.router.navigate(['/analysis', analysisId]);
    }

    /**
     * Chamado quando o modal pós-uso é exibido, para não mostrá-lo
     * novamente caso o usuário feche sem responder.
     */
    markPostUsageShown(): void {
        this._session.update(s => {
            const updated = { ...s, postUsageShown: true };
            this.persist(updated);
            return updated;
        });
    }

    /**
     * Chamado quando o usuário conclui (ou pula) o questionário pós-uso.
     */
    markPostUsageDone(data?: PostUsageData): void {
        const updated: SessionData = {
            ...this._session(),
            postUsageShown: true,
            postUsageDone:  true,
        };
        this.persist(updated);
        this._session.set(updated);
        this._postUsageDone.set(true);

        if (data) {
            try {
                localStorage.setItem(STORAGE_KEY_POST_USAGE, JSON.stringify(data));
            } catch { /* sem localStorage — continua */ }
        }
    }

    /** Para testes/desenvolvimento: reseta toda a sessão. */
    resetSession(): void {
        localStorage.removeItem(STORAGE_KEY_SESSION);
        localStorage.removeItem(STORAGE_KEY_POST_USAGE);
        this._session.set({ analysesCompleted: 0, postUsageShown: false, postUsageDone: false });
        this._postUsageDone.set(false);
    }

    // ── Helpers privados ──────────────────────────────────────────────

    private persist(data: SessionData): void {
        try {
            localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(data));
        } catch { /* sem localStorage */ }
    }

    private loadSession(): SessionData {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_SESSION);
            return raw
                ? JSON.parse(raw)
                : { analysesCompleted: 0, postUsageShown: false, postUsageDone: false };
        } catch {
            return { analysesCompleted: 0, postUsageShown: false, postUsageDone: false };
        }
    }

    private loadPostUsageDone(): boolean {
        try {
            return !!localStorage.getItem(STORAGE_KEY_POST_USAGE);
        } catch { return false; }
    }
}
