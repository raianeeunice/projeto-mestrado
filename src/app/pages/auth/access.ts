import { AppLogo } from '@/app/shared/logo/logo';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-access',
    standalone: true,
    imports: [ButtonModule, RouterModule, AppLogo],
    template: `
        <div
            class="min-h-screen min-w-screen overflow-hidden
                    bg-[#f1f5f9] dark:bg-surface-950
                    flex items-center justify-center px-4 py-10"
        >
            <div class="w-full max-w-3xl flex rounded-3xl overflow-hidden shadow-2xl">
                <!-- ── Painel direito — mensagem e ações ─────────────── -->
                <div
                    class="flex-1 bg-white dark:bg-surface-900
                            flex flex-col justify-center px-8 sm:px-14 py-14"
                >
                    <!-- Logo mobile -->
                    <app-logo></app-logo>

                    <!-- Eyebrow + título -->
                    <div class="my-8">
                        <div class="flex items-center gap-2 mb-3">
                            <span class="font-mono text-base text-orange-500 tracking-[0.18em] uppercase">
                                erro 403
                            </span>
                            <div class="h-px flex-1 bg-orange-200 dark:bg-orange-900/40"></div>
                        </div>

                        <h1
                            class="text-3xl sm:text-4xl font-black text-surface-900 dark:text-surface-0 leading-tight mb-3"
                        >
                            Acesso
                            <span class="text-orange-500">negado</span>
                        </h1>
                        <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                            Você não possui as permissões necessárias para acessar este recurso.
                        </p>
                    </div>

                    <!-- Cartão de orientação -->
                    <div
                        class="flex gap-3 p-4 mb-8 rounded-xl
                                bg-orange-50 dark:bg-orange-900/20
                                border border-orange-200 dark:border-orange-800"
                    >
                        <span class="text-orange-500 text-xl shrink-0 mt-0.5" aria-hidden="true">⚠</span>
                        <div>
                            <p class="text-base font-semibold text-orange-700 dark:text-orange-300 mb-1">
                                O que fazer agora?
                            </p>
                            <p class="text-base text-orange-800 dark:text-orange-200 leading-relaxed">
                                Entre em contato com o pesquisador responsável e solicite as credenciais ou permissões
                                adequadas para o seu perfil de participante.
                            </p>
                        </div>
                    </div>

                    <!-- Ações -->
                    <div class="flex flex-col sm:flex-row gap-3">
                        <button
                            pButton
                            type="button"
                            label="Voltar ao início"
                            icon="pi pi-home"
                            routerLink="/"
                            class="flex-1"
                        ></button>
                        <button
                            pButton
                            type="button"
                            label="Fazer login"
                            icon="pi pi-sign-in"
                            severity="secondary"
                            [outlined]="true"
                            routerLink="/auth/login"
                            class="flex-1"
                        ></button>
                    </div>

                    <!-- Divisor -->
                    <div class="flex items-center gap-3 my-8">
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                        <span class="text-base text-surface-400">Pesquisa UFS - PROCC</span>
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                    </div>

                    <!-- Rodapé LGPD -->
                    <div
                        class="p-4 rounded-xl
                                bg-surface-50 dark:bg-surface-800
                                border border-surface-200 dark:border-surface-700"
                    >
                        <div class="flex items-start gap-3">
                            <span class="text-lg shrink-0 mt-0.5">🔒</span>
                            <div>
                                <p class="text-base font-semibold text-surface-700 dark:text-surface-300 mb-1">
                                    Privacidade e segurança
                                </p>
                                <p class="text-base text-surface-500 dark:text-surface-400 leading-relaxed">
                                    O controle de acesso protege os dados dos participantes conforme a
                                    <strong class="text-surface-600 dark:text-surface-300"
                                        >Lei Geral de Proteção de Dados (LGPD · Lei nº 13.709/2018)</strong
                                    >. Apenas usuários autorizados têm acesso às informações da pesquisa.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Access {
    readonly reasons = [
        {
            icon: 'pi-user-minus',
            iconClass: 'text-orange-400',
            text: 'Sua conta ainda não foi aprovada pelo pesquisador responsável.'
        },
        {
            icon: 'pi-key',
            iconClass: 'text-amber-400',
            text: 'As credenciais utilizadas não concedem acesso a esta seção.'
        },
        {
            icon: 'pi-clock',
            iconClass: 'text-sky-400',
            text: 'Sua sessão pode ter expirado. Tente entrar novamente.'
        }
    ];
}
