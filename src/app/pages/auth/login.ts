import { AppLogo } from '@/app/shared/logo/logo';
import { AuthService } from '@/core/auth/auth.service';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ButtonModule, RouterModule, AppLogo],
    template: `
        <div
            class="min-h-screen min-w-screen overflow-hidden
                    bg-[#f1f5f9] dark:bg-surface-950
                    flex items-center justify-center px-4 py-10"
        >
            <div class="w-full max-w-5xl flex rounded-3xl overflow-hidden shadow-2xl">
                <div
                    class="hidden lg:flex flex-col justify-between
                            w-[46%] shrink-0 p-12
                            bg-surface-900 dark:bg-surface-950
                            relative overflow-hidden"
                >
                    <div class="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary-500/10"></div>
                    <div class="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-primary-500/8"></div>
                    <div class="absolute top-1/2 -right-8 w-32 h-32 rounded-full bg-primary-400/6"></div>

                    <div class="relative z-10">
                        <div class="mb-12"><app-logo /></div>
                        <h1 class="text-4xl font-black text-white leading-tight mb-4">
                            Avalie seus<br />
                            <span class="text-primary-400">requisitos</span>.
                        </h1>
                        <p class="text-base text-surface-400 leading-relaxed max-w-xs">
                            Uma ferramenta inteligente para análise de qualidade de histórias de usuário e critérios
                            BDD.
                        </p>
                    </div>

                    <div class="relative z-10 flex flex-col gap-2.5 mt-5">
                        @for (item of securityItems; track item.text) {
                            <div class="flex items-center gap-2.5">
                                <i class="pi text-base shrink-0" [class]="item.icon + ' ' + item.color"></i>
                                <p class="text-base text-surface-400 leading-relaxed">
                                    {{ item.text }}
                                </p>
                            </div>
                        }
                        <p class="text-base text-surface-600 mt-3 leading-relaxed">
                            Pesquisa de mestrado · Universidade Federal de Sergipe · UFS
                        </p>
                    </div>
                </div>

                <div
                    class="flex-1 bg-white dark:bg-surface-900
                            flex flex-col justify-center px-8 sm:px-14 py-14"
                >
                    <div class="flex items-center gap-2 mb-10 lg:hidden">
                        <app-logo />
                    </div>

                    <div class="mb-8">
                        <p
                            class="font-mono text-base text-primary-500
                                   tracking-[0.18em] uppercase mb-1"
                        >
                            Acesso à plataforma
                        </p>
                        <h2 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Bem-vindo(a)</h2>
                        <p class="text-base text-surface-500 dark:text-surface-400 mt-1">
                            Entre com sua conta Google para participar da pesquisa.
                        </p>
                    </div>

                    @if (errorMessage()) {
                        <div
                            class="flex items-start gap-2 p-3 rounded-lg mb-5
                                    bg-rose-50 dark:bg-rose-900/20
                                    border border-rose-200 dark:border-rose-800"
                        >
                            <i class="pi pi-exclamation-circle text-rose-500 shrink-0 mt-0.5"></i>
                            <p class="text-base text-rose-700 dark:text-rose-300 leading-relaxed">
                                {{ errorMessage() }}
                            </p>
                        </div>
                    }

                    <button
                        type="button"
                        (click)="loginWithGoogle()"
                        [disabled]="loading()"
                        class="group relative flex items-center justify-center gap-3
                               w-full py-3.5 px-5 rounded-xl border-2
                               font-semibold text-base transition-all duration-200
                               cursor-pointer select-none
                               bg-white dark:bg-surface-800
                               border-surface-200 dark:border-surface-700
                               text-surface-800 dark:text-surface-100
                               hover:border-primary-400
                               hover:bg-primary-50 dark:hover:bg-primary-900/20
                               hover:shadow-md active:scale-[0.98]
                               disabled:opacity-50 disabled:cursor-not-allowed
                               disabled:hover:border-surface-200
                               disabled:hover:bg-white disabled:hover:shadow-none"
                    >
                        @if (loading()) {
                            <span
                                class="w-5 h-5 rounded-full shrink-0
                                         border-2 border-surface-300 border-t-primary-500
                                         animate-spin"
                            >
                            </span>
                            <span>Entrando...</span>
                        } @else {
                            <svg
                                class="shrink-0 transition-transform duration-200
                                        group-hover:scale-110"
                                width="20"
                                height="20"
                                viewBox="0 0 48 48"
                                xmlns="http://www.w3.org/2000/svg"
                                aria-hidden="true"
                            >
                                <path
                                    fill="#EA4335"
                                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0
                                         24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                                />
                                <path
                                    fill="#4285F4"
                                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26
                                         5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19
                                         C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16
                                         2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                                />
                            </svg>
                            <span>Continuar com o Google</span>
                        }
                    </button>

                    <div class="flex items-center gap-3 my-7">
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                        <span class="text-base text-surface-400">Autenticação Segura</span>
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                    </div>

                    <div class="flex flex-col gap-2 mb-7 lg:hidden">
                        @for (item of securityItems; track item.text) {
                            <div class="flex items-center gap-2">
                                <i class="pi text-base shrink-0" [class]="item.icon + ' ' + item.color"></i>
                                <p class="text-base text-surface-500 dark:text-surface-400">
                                    {{ item.text }}
                                </p>
                            </div>
                        }
                    </div>

                    <div
                        class="p-4 rounded-xl bg-surface-50 dark:bg-surface-800
                                border border-surface-200 dark:border-surface-700"
                    >
                        <div class="flex items-start gap-3">
                            <span class="text-lg shrink-0 mt-0.5">🎓</span>
                            <div>
                                <p
                                    class="text-base font-semibold
                                           text-surface-700 dark:text-surface-300 mb-1"
                                >
                                    Participante da pesquisa?
                                </p>
                                <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                    Faça login com a conta Google informada pelo pesquisador. Sua participação é
                                    voluntária e os dados são tratados conforme a LGPD (Lei nº 13.709/2018).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Login {
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    readonly loading = signal(false);
    readonly errorMessage = signal('');

    async loginWithGoogle(): Promise<void> {
        if (this.loading()) return;

        this.loading.set(true);
        this.errorMessage.set('');

        try {
            const user = await this.authService.loginWithGoogle();

            if (user) {
                await this.router.navigateByUrl('/analyze-user-story');
            }
        } catch (error: unknown) {
            this.errorMessage.set(this.getErrorMessage(error));
            this.loading.set(false);
        }
    }

    private getErrorMessage(error: unknown): string {
        const code = (error as { code?: string })?.code ?? '';
        switch (code) {
            case 'auth/popup-closed-by-user':
            case 'auth/cancelled-popup-request':
                return 'O login foi cancelado. Tente novamente.';
            case 'auth/popup-blocked':
                return 'O navegador bloqueou a janela de login. Permita pop-ups e tente novamente.';
            case 'auth/network-request-failed':
                return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
            default:
                return 'Não foi possível realizar o login. Tente novamente.';
        }
    }

    readonly securityItems = [
        {
            icon: 'pi-shield',
            color: 'text-emerald-500',
            text: 'Autenticação gerenciada pelo Google — sua senha nunca toca nossos servidores.'
        },
        {
            icon: 'pi-lock',
            color: 'text-sky-500',
            text: 'Dados armazenados com criptografia e isolados por usuário (Firestore).'
        },
        {
            icon: 'pi-file-edit',
            color: 'text-primary-500',
            text: 'Você decide o que é salvo — consentimento LGPD antes de qualquer coleta.'
        }
    ];
}
