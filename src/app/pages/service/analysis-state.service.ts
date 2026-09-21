import { AnalysisResult } from '@/app/models/analysis.model';
import { AuthService } from '@/core/auth/auth.service';
import { environment } from '@/environments/environments';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import {
    collection,
    doc,
    getDoc,
    getFirestore,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    setDoc
} from 'firebase/firestore';
import { firstValueFrom } from 'rxjs';
import { AnalysisApiService } from './analysis-api.service';
import { LgpdConsentService } from './lgpd-consent.service';

const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
const db = getFirestore(app);

interface SavedAnalysisResult {
    investAnalysis: AnalysisResult['investAnalysis'];
    acceptanceCriteriaAnalysis: AnalysisResult['acceptanceCriteriaAnalysis'];
    summary: Pick<AnalysisResult['summary'], 'investScore' | 'acceptanceCriteriaScore' | 'overallScore'>;
}

interface SavedAnalysisDoc {
    id: string;
    titulo: string;
    resultado: SavedAnalysisResult;
    createdAt: string;
}

function createSavedAnalysisResult(result: AnalysisResult): SavedAnalysisResult {
    return {
        investAnalysis: result.investAnalysis,
        acceptanceCriteriaAnalysis: result.acceptanceCriteriaAnalysis,
        summary: {
            investScore: result.summary.investScore,
            acceptanceCriteriaScore: result.summary.acceptanceCriteriaScore,
            overallScore: result.summary.overallScore
        }
    };
}

@Injectable({ providedIn: 'root' })
export class AnalysisStateService {
    private readonly auth = inject(AuthService);
    private readonly consent = inject(LgpdConsentService);
    private readonly api = inject(AnalysisApiService);

    private readonly _current = signal<AnalysisResult | null>(null);

    private readonly _saved = signal<AnalysisResult[]>([]);

    private readonly _savedLoading = signal(true);

    readonly savedAnalyses = computed(() => this._saved());

    readonly savedLoading = computed(() => this._savedLoading());

    private unsubscribeSnapshot?: () => void;

    constructor() {
        effect(() => {
            const uid = this.auth.user()?.uid;
            const allowed = this.consent.isGranted();

            this.unsubscribeSnapshot?.();
            this.unsubscribeSnapshot = undefined;

            if (uid && allowed) {
                this._savedLoading.set(true);
                this.unsubscribeSnapshot = this.listenToSavedAnalyses(uid);
            } else {
                this._saved.set([]);
                this._savedLoading.set(false);
            }
        });
    }

    get(): AnalysisResult | null {
        return this._current();
    }

    set(result: AnalysisResult): void {
        this._current.set(result);
    }

    async analyze(...args: Parameters<AnalysisApiService['analyze']>): Promise<AnalysisResult> {
        const result = await firstValueFrom(this.api.analyze(...args));

        this._current.set(result);

        return result;
    }

    rewrite(...args: Parameters<AnalysisApiService['rewrite']>) {
        return firstValueFrom(this.api.rewrite(...args));
    }

    async fetchById(id: string): Promise<AnalysisResult | null> {
        if (this._current()?.analysisId === id) {
            return this._current();
        }

        const cached = this._saved().find((analysis) => analysis.analysisId === id);

        if (cached) {
            return cached;
        }

        const fromFirestore = await this.fetchFromFirestore(id);

        if (fromFirestore) {
            return fromFirestore;
        }

        try {
            const fromApi = await firstValueFrom(this.api.getById(id));

            this._current.set(fromApi);

            return fromApi;
        } catch {
            return null;
        }
    }

    listFromApi(): Promise<AnalysisResult[]> {
        return firstValueFrom(this.api.list());
    }

    async saveIfConsented(result: AnalysisResult, titulo: string): Promise<void> {
        if (!this.consent.isGranted()) {
            return;
        }

        const uid = this.auth.user()?.uid;

        if (!uid) {
            return;
        }

        const analysisId = result.analysisId;

        const ref = doc(db, `users/${uid}/analyses/${analysisId}`);

        const record: SavedAnalysisDoc = {
            id: analysisId,
            titulo,
            resultado: createSavedAnalysisResult(result),
            createdAt: result.metadata?.createdAt ?? new Date().toISOString()
        };

        try {
            await setDoc(ref, {
                ...record,
                savedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('[AnalysisStateService] Erro ao salvar análise:', error);
            throw error;
        }
    }

    private async fetchFromFirestore(id: string): Promise<AnalysisResult | null> {
        const uid = this.auth.user()?.uid;

        if (!uid) {
            return null;
        }

        const ref = doc(db, `users/${uid}/analyses/${id}`);

        try {
            const snapshot = await getDoc(ref);

            if (!snapshot.exists()) {
                return null;
            }

            const data = snapshot.data() as SavedAnalysisDoc;

            return {
                analysisId: data['id'],
                metadata: {
                    createdAt: data['createdAt']
                },
                summary: data['resultado']['summary'],
                investAnalysis: data['resultado']['investAnalysis'],
                acceptanceCriteriaAnalysis: data['resultado']['acceptanceCriteriaAnalysis']
            } as AnalysisResult;
        } catch (error) {
            console.error('[AnalysisStateService] Erro ao buscar análise:', error);

            return null;
        }
    }

    private listenToSavedAnalyses(uid: string): () => void {
        const analysesQuery = query(collection(db, `users/${uid}/analyses`), orderBy('createdAt', 'desc'));

        return onSnapshot(
            analysesQuery,
            (snapshot) => {
                const items = snapshot.docs.map((document) => {
                    const data = document.data() as SavedAnalysisDoc;

                    return {
                        analysisId: data['id'],
                        metadata: {
                            createdAt: data['createdAt']
                        },
                        summary: data['resultado']['summary'],
                        investAnalysis: data['resultado']['investAnalysis'],
                        acceptanceCriteriaAnalysis: data['resultado']['acceptanceCriteriaAnalysis'],
                        title: data['titulo']
                    } as AnalysisResult;
                });

                this._saved.set(items);
                this._savedLoading.set(false);
            },
            (error) => {
                console.error('[AnalysisStateService] Erro ao escutar análises:', error);

                this._saved.set([]);
                this._savedLoading.set(false);
            }
        );
    }
}
