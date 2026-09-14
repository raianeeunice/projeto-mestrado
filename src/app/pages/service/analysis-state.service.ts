import { AnalysisResult } from '@/app/models/analysis.model';
import { AuthService } from '@/core/auth/auth.service';
import { environment } from '@/environments/environments';
import { computed, inject, Injectable, signal } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    limit,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    Timestamp
} from 'firebase/firestore';
import { LgpdConsentService } from './lgpd-consent.service';

export interface AnalysisSummary {
    analysisId: string;
    titulo: string;
    overallScore: number;
    overallQuality: string;
    status: string;
    createdAt: Timestamp | string;
    userId: string;
    fullResult?: string;
}

const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
const db = getFirestore(app);

@Injectable({ providedIn: 'root' })
export class AnalysisStateService {
    private readonly auth = inject(AuthService);
    private readonly consent = inject(LgpdConsentService);

    private readonly _result = signal<AnalysisResult | null>(null);

    readonly result = computed(() => this._result());

    set(result: AnalysisResult): void {
        this._result.set(result);
    }

    get(): AnalysisResult | null {
        return this._result();
    }

    clear(): void {
        this._result.set(null);
    }

    async saveIfConsented(result: AnalysisResult, titulo: string): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (!uid || !this.consent.isGranted()) return;

        const summary: AnalysisSummary = {
            analysisId: result.analysisId,
            titulo,
            overallScore: result.summary.overallScore,
            overallQuality: result.summary.overallQuality,
            status: result.status,
            createdAt: serverTimestamp() as unknown as Timestamp,
            userId: uid,
            fullResult: JSON.stringify(result)
        };

        const ref = doc(db, `users/${uid}/analyses/${result.analysisId}`);
        await setDoc(ref, summary);
    }

    async fetchById(analysisId: string): Promise<AnalysisResult | null> {
        const uid = this.auth.user()?.uid;
        if (!uid) return null;

        const ref = doc(db, `users/${uid}/analyses/${analysisId}`);
        const snapshot = await getDoc(ref);
        if (!snapshot.exists()) return null;

        const data = snapshot.data() as AnalysisSummary;
        if (!data.fullResult) return null;

        try {
            return JSON.parse(data.fullResult) as AnalysisResult;
        } catch {
            return null;
        }
    }

    async listHistory(): Promise<AnalysisSummary[]> {
        const uid = this.auth.user()?.uid;
        if (!uid || !this.consent.isGranted()) return [];

        const col = collection(db, `users/${uid}/analyses`);
        const q = query(col, orderBy('createdAt', 'desc'), limit(50));
        const snap = await getDocs(q);

        return snap.docs.map((d) => {
            const data = d.data() as AnalysisSummary;
            const { fullResult: _, ...summary } = data;

            return summary;
        });
    }

    async delete(analysisId: string): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (!uid) return;

        const ref = doc(db, `users/${uid}/analyses/${analysisId}`);
        await deleteDoc(ref);
    }
}
