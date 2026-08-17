import { Injectable, computed, signal } from '@angular/core';
import { ConsentRecord, ConsentStatus } from '@/app/models/lgpd-consent.model';

const STORAGE_KEY = 'usq_lgpd_consent_v1';
const CONSENT_VERSION = '1.0';

@Injectable({ providedIn: 'root' })
export class LgpdConsentService {
    private readonly _record = signal<ConsentRecord | null>(this.load());

    /** Registro completo da decisão (ou null se ainda não decidiu) */
    readonly record = computed(() => this._record());

    /** true assim que o usuário toma QUALQUER decisão (permitir ou não permitir) */
    readonly hasDecided = computed(() => this._record() !== null);

    /** true somente se o usuário autorizou o salvamento dos dados */
    readonly isGranted = computed(() => this._record()?.status === 'granted');

    /** Usuário permitiu salvar ID, título e resultado da avaliação */
    grant(): void {
        this.persist('granted');
    }

    /**
     * Usuário NÃO permitiu salvar seus dados.
     * A própria recusa é registrada localmente (sem nenhum dado da história),
     * apenas para fins de auditoria/controle de acesso às rotas de histórico.
     */
    decline(): void {
        this.persist('declined');
    }

    /** Permite ao usuário revisar a decisão mais tarde (ex.: em uma futura tela de privacidade) */
    reset(): void {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // localStorage indisponível — segue sem persistir
        }
        this._record.set(null);
    }

    private persist(status: ConsentStatus): void {
        const record: ConsentRecord = {
            status,
            decidedAt: new Date().toISOString(),
            version: CONSENT_VERSION
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
        } catch {
            // localStorage indisponível — continua apenas em memória nesta sessão
        }
        this._record.set(record);
    }

    private load(): ConsentRecord | null {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw) as ConsentRecord;
            // Se os termos forem atualizados no futuro, força uma nova decisão
            if (parsed.version !== CONSENT_VERSION) return null;
            return parsed;
        } catch {
            return null;
        }
    }
}
