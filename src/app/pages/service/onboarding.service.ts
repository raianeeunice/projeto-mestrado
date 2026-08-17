import { OnboardingData } from '@/app/models/onboarding.model';
import { Injectable, signal, computed } from '@angular/core';


const STORAGE_KEY = 'usq_onboarding_v1';

@Injectable({ providedIn: 'root' })
export class OnboardingService {

    private readonly _completed = signal<boolean>(this.loadCompleted());
    private readonly _data      = signal<OnboardingData | null>(this.loadData());

    /** true se o usuário já completou o questionário */
    readonly completed = computed(() => this._completed());

    /** Dados salvos do questionário */
    readonly data = computed(() => this._data());

    /** Deve exibir o modal de onboarding? */
    readonly shouldShowOnboarding = computed(() => !this._completed());

    save(data: OnboardingData): void {
        const record = { ...data, completedAt: new Date().toISOString() };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
        } catch {
            // localStorage indisponível — continua sem persistir
        }
        this._data.set(record);
        this._completed.set(true);
    }

    /** Reseta o estado (útil para testes ou re-exibir o questionário) */
    reset(): void {
        localStorage.removeItem(STORAGE_KEY);
        this._completed.set(false);
        this._data.set(null);
    }

    private loadCompleted(): boolean {
        try {
            return !!localStorage.getItem(STORAGE_KEY);
        } catch {
            return false;
        }
    }

    private loadData(): OnboardingData | null {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }
}
