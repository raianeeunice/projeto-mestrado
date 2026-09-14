import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
    getRedirectResult,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signInWithRedirect,
    signOut,
    User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firebaseAuth, firebaseDb } from '../firebase/firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly auth = firebaseAuth;
    private readonly db = firebaseDb;
    private readonly platformId = inject(PLATFORM_ID);

    private readonly _user = signal<User | null>(null);
    private readonly _loading = signal<boolean>(true);

    readonly user = this._user.asReadonly();
    readonly loading = this._loading.asReadonly();

    private resolveAuthReady!: () => void;

    readonly authReady = new Promise<void>((resolve) => {
        this.resolveAuthReady = resolve;
    });

    constructor() {
        onAuthStateChanged(this.auth, async (user) => {
            if (user) {
                await this.ensureUserDocument(user).catch((err) =>
                    console.warn('[AuthService] ensureUserDocument:', err)
                );
            }
            this._user.set(user);
            this._loading.set(false);
            this.resolveAuthReady();
        });
    }

    async loginWithGoogle(): Promise<User | null> {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });

        if (this.isMobile()) {
            await signInWithRedirect(this.auth, provider);
        }

        try {
            const result = await signInWithPopup(this.auth, provider);
            return result.user;
        } catch (err: unknown) {
            const code = (err as { code?: string })?.code ?? '';

            if (code === 'auth/popup-blocked' || code === 'auth/popup-closed-by-user') {
            }

            throw err;
        }
    }

    async handleRedirectResult(): Promise<User | null> {
        if (!this.isBrowser()) return null;
        try {
            const result = await getRedirectResult(this.auth);
            return result?.user ?? null;
        } catch (err) {
            console.warn('[AuthService] handleRedirectResult:', err);
            return null;
        }
    }

    async getCurrentUser(): Promise<User | null> {
        await this.authReady;
        return this.auth.currentUser;
    }

    async logout(): Promise<void> {
        await signOut(this.auth);
    }

    private async ensureUserDocument(user: User): Promise<void> {
        const ref = doc(this.db, `users/${user.uid}`);
        const snapshot = await getDoc(ref);
        if (!snapshot.exists()) {
            await setDoc(ref, {
                uid: user.uid,
                email: user.email ?? '',
                displayName: user.displayName ?? '',
                photoURL: user.photoURL ?? ''
            });
        }
    }

    private isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    private isMobile(): boolean {
        if (!this.isBrowser()) return false;
        return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    }
}
