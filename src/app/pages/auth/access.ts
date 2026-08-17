import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-access',
    standalone: true,
    imports: [ButtonModule, RouterModule],
    template: `
        <div
            class="min-h-screen min-w-screen overflow-hidden
                    bg-[#f1f5f9] dark:bg-surface-950
                    flex items-center justify-center px-4 py-10"
        >
            <div class="w-full max-w-5xl flex rounded-3xl overflow-hidden shadow-2xl">
                <!-- ── Painel esquerdo — contexto visual ─────────────── -->
                <div
                    class="hidden lg:flex flex-col justify-between
                            w-[46%] shrink-0 p-12
                            bg-surface-900 dark:bg-surface-950
                            relative overflow-hidden"
                >
                    <!-- Círculos decorativos -->
                    <div
                        class="absolute -top-24 -left-24 w-80 h-80 rounded-full
                                bg-orange-500/10"
                    ></div>
                    <div
                        class="absolute -bottom-16 -right-16 w-64 h-64 rounded-full
                                bg-orange-500/8"
                    ></div>

                    <!-- Logo -->
                    <div class="relative z-10 flex items-center gap-3">
                        <div
                            class="w-9 h-9 rounded-xl bg-primary-500
                                    flex items-center justify-center shrink-0"
                        >
                            <span class="font-mono text-base font-black text-white">Q</span>
                        </div>
                        <div>
                            <p class="font-mono text-sm font-bold text-white leading-none">User Story</p>
                            <p class="font-mono text-xs text-surface-400 leading-none mt-0.5">Quality</p>
                        </div>
                    </div>

                    <!-- Ícone central -->
                    <div class="relative z-10 flex flex-col items-center gap-6 py-8">
                        <div
                            class="w-28 h-28 rounded-full
                                    bg-orange-500/10 border-2 border-orange-500/30
                                    flex items-center justify-center"
                        >
                            <div
                                class="w-20 h-20 rounded-full
                                        bg-orange-500/15 border border-orange-500/40
                                        flex items-center justify-center"
                            >
                                <i class="pi pi-lock text-4xl text-orange-400"></i>
                            </div>
                        </div>
                        <div class="text-center">
                            <p class="font-mono text-xs text-orange-400/80 tracking-[0.2em] uppercase mb-2">
                                acesso restrito
                            </p>
                            <p class="text-sm text-surface-400 leading-relaxed max-w-xs text-center">
                                Esta área exige permissões específicas ou dados compartilhados pela pesquisa.
                            </p>
                        </div>
                    </div>

                    <!-- O que pode ter causado -->
                    <div class="relative z-10 flex flex-col gap-3">
                        <p class="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">
                            Possíveis motivos
                        </p>
                        @for (reason of reasons; track reason.text) {
                            <div
                                class="flex items-start gap-3 p-3 rounded-xl
                                        bg-white/5 border border-white/8"
                            >
                                <i
                                    class="pi shrink-0 mt-0.5 text-sm"
                                    [class]="reason.icon + ' ' + reason.iconClass"
                                ></i>
                                <p class="text-xs text-surface-400 leading-relaxed">
                                    {{ reason.text }}
                                </p>
                            </div>
                        }
                    </div>
                </div>

                <!-- ── Painel direito — mensagem e ações ─────────────── -->
                <div
                    class="flex-1 bg-white dark:bg-surface-900
                            flex flex-col justify-center px-8 sm:px-14 py-14"
                >
                    <!-- Logo mobile -->
                    <div class="flex items-center gap-2 mb-10 lg:hidden">
                        <div
                            class="w-8 h-8 rounded-lg bg-primary-500
                                    flex items-center justify-center shrink-0"
                        >
                            <span class="font-mono text-sm font-black text-white">Q</span>
                        </div>
                        <span
                            class="font-mono text-sm font-bold
                                     text-surface-900 dark:text-surface-0"
                        >
                            User Story Quality
                        </span>
                    </div>

                    <!-- Eyebrow + título -->
                    <div class="mb-8">
                        <div class="flex items-center gap-2 mb-3">
                            <span
                                class="font-mono text-xs text-orange-500
                                         tracking-[0.18em] uppercase"
                            >
                                erro 403
                            </span>
                            <div class="h-px flex-1 bg-orange-200 dark:bg-orange-900/40"></div>
                        </div>

                        <h1
                            class="text-3xl sm:text-4xl font-black
                                   text-surface-900 dark:text-surface-0
                                   leading-tight mb-3"
                        >
                            Acesso<br />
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
                            <p class="text-sm font-semibold text-orange-700 dark:text-orange-300 mb-1">
                                O que fazer agora?
                            </p>
                            <p class="text-sm text-orange-800 dark:text-orange-200 leading-relaxed">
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
                        <span class="text-xs text-surface-400">pesquisa UFS</span>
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
                                <p
                                    class="text-xs font-semibold
                                           text-surface-700 dark:text-surface-300 mb-1"
                                >
                                    Privacidade e segurança
                                </p>
                                <p class="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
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
