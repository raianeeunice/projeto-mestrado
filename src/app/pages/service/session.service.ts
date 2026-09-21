import { PostUsageData } from '@/app/models/post-usage.model';
import { AuthService } from '@/core/auth/auth.service';
import { environment } from '@/environments/environments';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { getApps, initializeApp } from 'firebase/app';
import { doc, getDoc, getFirestore, increment, serverTimestamp, setDoc } from 'firebase/firestore';

const ANALYSES_THRESHOLD = 5;

const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
const db = getFirestore(app);

interface SessionSnapshot {
    analysesCompleted: number;
    postUsageShown: boolean;
    postUsageDone: boolean;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
    private readonly router = inject(Router);
    private readonly auth = inject(AuthService);

    private readonly _session = signal<SessionSnapshot>({
        analysesCompleted: 0,
        postUsageShown: false,
        postUsageDone: false
    });

    readonly analysesCompleted = computed(() => this._session().analysesCompleted);
    readonly postUsageDone = computed(() => this._session().postUsageDone);

    readonly shouldShowPostUsage = computed(() => {
        const s = this._session();
        return s.analysesCompleted >= ANALYSES_THRESHOLD && !s.postUsageShown && !s.postUsageDone;
    });

    async loadForUser(): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (!uid) return;

        const ref = doc(db, `users/${uid}/session/current`);
        const snapshot = await getDoc(ref);

        if (snapshot.exists()) {
            this._session.set(snapshot.data() as SessionSnapshot);
        } else {
            const initial: SessionSnapshot = {
                analysesCompleted: 0,
                postUsageShown: false,
                postUsageDone: false
            };
            await setDoc(ref, { ...initial, createdAt: serverTimestamp() });
            this._session.set(initial);
        }
    }

    async registerAnalysisCompleted(analysisId: string): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (uid) {
            const ref = doc(db, `users/${uid}/session/current`);

            await setDoc(
                ref,
                {
                    analysesCompleted: increment(1),
                    lastAnalysisAt: serverTimestamp()
                },
                { merge: true }
            );

            this._session.update((s) => ({
                ...s,
                analysesCompleted: s.analysesCompleted + 1
            }));
        }
        this.router.navigate(['/analysis', analysisId]);
    }

    async markPostUsageShown(): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (uid) {
            const ref = doc(db, `users/${uid}/session/current`);
            await setDoc(ref, { postUsageShown: true }, { merge: true });
        }
        this._session.update((s) => ({ ...s, postUsageShown: true }));
    }

    async markPostUsageDone(data?: PostUsageData): Promise<void> {
        const uid = this.auth.user()?.uid;

        if (uid) {
            const sessionRef = doc(db, `users/${uid}/session/current`);
            await setDoc(
                sessionRef,
                {
                    postUsageShown: true,
                    postUsageDone: true,
                    completedAt: serverTimestamp()
                },
                { merge: true }
            );

            if (data) {
                const postRef = doc(db, `users/${uid}/postUsage/questionnaire`);
                await setDoc(postRef, {
                    ...data,
                    completedAt: new Date().toISOString(),
                    savedAt: serverTimestamp()
                });
            }
        }

        this._session.update((s) => ({
            ...s,
            postUsageShown: true,
            postUsageDone: true
        }));
    }

    async resetSession(): Promise<void> {
        const uid = this.auth.user()?.uid;
        if (uid) {
            const ref = doc(db, `users/${uid}/session/current`);
            await setDoc(ref, {
                analysesCompleted: 0,
                postUsageShown: false,
                postUsageDone: false,
                resetAt: serverTimestamp()
            });
        }
        this._session.set({
            analysesCompleted: 0,
            postUsageShown: false,
            postUsageDone: false
        });
    }
}
