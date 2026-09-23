import { OnboardingData } from '@/app/models/onboarding.model';
import { AuthService } from '@/core/auth/auth.service';
import { environment } from '@/environments/environments';
import { computed, inject, Injectable, signal } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import { deleteDoc, doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const ONBOARDING_VERSION = '1.0';

const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);

const db = getFirestore(app);

@Injectable({ providedIn: 'root' })
export class OnboardingService {
    private readonly auth = inject(AuthService);

    private readonly _completed = signal<boolean>(false);
    private readonly _data = signal<OnboardingData | null>(null);
    private readonly _loaded = signal<boolean>(false);
    private readonly _modalDismissed = signal<boolean>(false);

    readonly data = computed(() => this._data());
    readonly loaded = computed(() => this._loaded());
    readonly completed = computed(() => this._completed());
    readonly pending = computed(() => this._loaded() && !this._completed());
    readonly shouldShowOnboarding = computed(() => this._loaded() && !this._completed() && !this._modalDismissed());
    readonly shouldRequestConsent = computed(() => this._loaded() && this._completed());

    dismissOnboarding(): void {
        this._modalDismissed.set(true);
    }

    openOnboarding(): void {
        this._modalDismissed.set(false);
    }

    async loadForUser(): Promise<void> {
        const user = await this.auth.getCurrentUser();
        const uid = user?.uid;

        if (!uid) {
            this._completed.set(false);
            this._data.set(null);
            this._loaded.set(true);
            return;
        }

        const ref = doc(db, `users/${uid}/onboarding/prequestionnaire`);

        const snapshot = await getDoc(ref);

        this._completed.set(false);
        this._data.set(null);
        this._modalDismissed.set(false);

        if (snapshot.exists()) {
            const data = snapshot.data() as OnboardingData & {
                version?: string;
            };

            if (data.version === ONBOARDING_VERSION) {
                this._data.set(data);
                this._completed.set(true);
            }
        }

        this._loaded.set(true);
    }

    async save(data: OnboardingData): Promise<void> {
        const uid = this.auth.user()?.uid;

        if (!uid) {
            return;
        }

        const record = {
            ...data,
            completedAt: new Date().toISOString(),
            version: ONBOARDING_VERSION,
            savedAt: serverTimestamp()
        };

        const ref = doc(db, `users/${uid}/onboarding/prequestionnaire`);

        await setDoc(ref, record);

        this._data.set(data);
        this._completed.set(true);
        this._modalDismissed.set(true);
        this._loaded.set(true);
    }

    async reset(): Promise<void> {
        const uid = this.auth.user()?.uid;

        if (uid) {
            const ref = doc(db, `users/${uid}/onboarding/prequestionnaire`);

            await deleteDoc(ref);
        }

        this._completed.set(false);
        this._data.set(null);
        this._modalDismissed.set(false);
        this._loaded.set(true);
    }
}
