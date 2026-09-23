import { ConsentRecord, ConsentStatus } from '@/app/models/lgpd-consent.model';
import { AuthService } from '@/core/auth/auth.service';
import { environment } from '@/environments/environments';
import { computed, inject, Injectable, signal } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const CONSENT_VERSION = '1.0';

const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
const db = getFirestore(app);

@Injectable({ providedIn: 'root' })
export class LgpdConsentService {
    private readonly auth = inject(AuthService);
    private readonly _record = signal<ConsentRecord | null>(null);
    private readonly _loaded = signal<boolean>(false);

    readonly record = computed(() => this._record());

    readonly loaded = computed(() => this._loaded());

    readonly hasDecided = computed(() => this._record() !== null);

    readonly isGranted = computed(() => this._record()?.status === 'granted');

    async loadForUser(): Promise<void> {
        const user = await this.auth.getCurrentUser();
        const uid = user?.uid;

        if (!uid) {
            this._loaded.set(true);
            return;
        }

        const ref = doc(db, `users/${uid}/consent/lgpd`);
        const snapshot = await getDoc(ref);

        if (snapshot.exists()) {
            const data = snapshot.data() as ConsentRecord;
            this._record.set(data.version === CONSENT_VERSION ? data : null);
        } else {
            this._record.set(null);
        }
        this._loaded.set(true);
    }

    async reset(): Promise<void> {
        const user = await this.auth.getCurrentUser();
        const uid = user?.uid;
        if (!uid) return;

        this._record.set(null);
        this._loaded.set(false);
        await this.loadForUser();
    }

    private async persist(status: ConsentStatus): Promise<void> {
        const user = await this.auth.getCurrentUser();
        const uid = user?.uid;
        if (!uid) return;

        const record: ConsentRecord = {
            status,
            decidedAt: new Date().toISOString(),
            version: CONSENT_VERSION
        };

        const ref = doc(db, `users/${uid}/consent/lgpd`);

        await setDoc(ref, { ...record, updatedAt: serverTimestamp() });
        this._record.set(record);
    }

    async grant(): Promise<void> {
        await this.persist('granted');
    }

    async decline(): Promise<void> {
        await this.persist('declined');
    }
}
