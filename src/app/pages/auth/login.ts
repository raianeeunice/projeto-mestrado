import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule],
    template: `
        <div
            class="min-h-screen min-w-screen overflow-hidden
                    bg-[#f1f5f9] dark:bg-surface-950
                    flex items-center justify-center px-4 py-10"
        >
            <div class="w-full max-w-5xl flex rounded-3xl overflow-hidden shadow-2xl">
                <!-- ── Painel esquerdo — identidade ──────────────────── -->
                <div
                    class="hidden lg:flex flex-col justify-between
                            w-[46%] shrink-0 p-12
                            bg-surface-900 dark:bg-surface-950
                            relative overflow-hidden"
                >
                    <!-- Círculos decorativos de fundo -->
                    <div
                        class="absolute -top-24 -left-24 w-80 h-80 rounded-full
                                bg-primary-500/10"
                    ></div>
                    <div
                        class="absolute -bottom-16 -right-16 w-64 h-64 rounded-full
                                bg-primary-500/8"
                    ></div>
                    <div
                        class="absolute top-1/2 -right-8 w-32 h-32 rounded-full
                                bg-primary-400/6"
                    ></div>

                    <!-- Logo + nome -->
                    <div class="relative z-10">
                        <div class="flex items-center gap-3 mb-12">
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

                        <!-- Headline -->
                        <h1 class="text-4xl font-black text-white leading-tight mb-4">
                            Avalie seus<br />
                            <span class="text-primary-400">requisitos</span><br />
                            com precisão.
                        </h1>
                        <p class="text-base text-surface-400 leading-relaxed max-w-xs">
                            Uma ferramenta inteligente para análise de qualidade de histórias de usuário e critérios
                            BDD.
                        </p>
                    </div>

                    <!-- Cards de métricas decorativos -->
                    <div class="relative z-10 flex flex-col gap-3">
                        @for (metric of metrics; track metric.label) {
                            <div
                                class="flex items-center gap-3 p-3 rounded-xl
                                        bg-white/5 border border-white/10"
                            >
                                <div
                                    class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                                    [class]="metric.iconBg"
                                >
                                    <i class="text-sm pi" [class]="metric.icon + ' ' + metric.iconColor"></i>
                                </div>
                                <div class="flex-1 min-w-0">
                                    <p class="text-xs text-surface-400">{{ metric.label }}</p>
                                    <p class="text-sm font-semibold text-white">{{ metric.value }}</p>
                                </div>
                                <span class="text-xs font-medium px-1.5 py-0.5 rounded" [class]="metric.badgeClass">
                                    {{ metric.badge }}
                                </span>
                            </div>
                        }

                        <!-- Rodapé do painel -->
                        <p class="text-xs text-surface-600 mt-2 leading-relaxed">
                            Pesquisa de mestrado · Universidade Federal de Sergipe ·
                            <span class="text-surface-500">UFS</span>
                        </p>
                    </div>
                </div>

                <!-- ── Painel direito — formulário ───────────────────── -->
                <div
                    class="flex-1 bg-white dark:bg-surface-900
                            flex flex-col justify-center px-8 sm:px-14 py-14"
                >
                    <!-- Cabeçalho mobile (logo só aparece em telas pequenas) -->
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

                    <!-- Título -->
                    <div class="mb-8">
                        <p
                            class="font-mono text-xs text-primary-500 tracking-[0.18em]
                                   uppercase mb-1"
                        >
                            Acesso à plataforma
                        </p>
                        <h2 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Bem-vindo de volta</h2>
                        <p class="text-sm text-surface-500 dark:text-surface-400 mt-1">
                            Entre com suas credenciais para continuar.
                        </p>
                    </div>

                    <!-- Formulário -->
                    <div class="flex flex-col gap-5">
                        <!-- E-mail -->
                        <div class="flex flex-col gap-2">
                            <label for="email" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                                E-mail institucional
                            </label>
                            <input
                                pInputText
                                id="email"
                                type="email"
                                placeholder="seu@email.com"
                                [(ngModel)]="email"
                                autocomplete="email"
                                class="w-full"
                            />
                        </div>

                        <!-- Senha -->
                        <div class="flex flex-col gap-2">
                            <div class="flex items-center justify-between">
                                <label
                                    for="password"
                                    class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                >
                                    Senha
                                </label>
                                <a
                                    class="text-xs text-primary-500 hover:text-primary-600
                                           cursor-pointer font-medium transition-colors"
                                >
                                    Esqueci minha senha
                                </a>
                            </div>
                            <p-password
                                id="password"
                                [(ngModel)]="password"
                                placeholder="••••••••"
                                [toggleMask]="true"
                                [fluid]="true"
                                [feedback]="false"
                                autocomplete="current-password"
                            />
                        </div>

                        <!-- Erro -->
                        @if (errorMessage()) {
                            <div
                                class="flex items-center gap-2 p-3 rounded-lg
                                        bg-rose-50 dark:bg-rose-900/20
                                        border border-rose-200 dark:border-rose-800"
                            >
                                <i class="pi pi-exclamation-circle text-rose-500 shrink-0"></i>
                                <p class="text-sm text-rose-700 dark:text-rose-300">
                                    {{ errorMessage() }}
                                </p>
                            </div>
                        }

                        <!-- Botão de acesso -->
                        <button
                            pButton
                            type="button"
                            label="Entrar na plataforma"
                            icon="pi pi-arrow-right"
                            iconPos="right"
                            [loading]="loading()"
                            [disabled]="!canSubmit()"
                            (click)="submit()"
                            class="w-full mt-1"
                        ></button>
                    </div>

                    <!-- Divider -->
                    <div class="flex items-center gap-3 my-8">
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                        <span class="text-xs text-surface-400">pesquisa UFS</span>
                        <div class="h-px flex-1 bg-surface-200 dark:bg-surface-700"></div>
                    </div>

                    <!-- Info da pesquisa -->
                    <div
                        class="p-4 rounded-xl
                                bg-surface-50 dark:bg-surface-800
                                border border-surface-200 dark:border-surface-700"
                    >
                        <div class="flex items-start gap-3">
                            <span class="text-lg shrink-0 mt-0.5">🎓</span>
                            <div>
                                <p class="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
                                    Participante da pesquisa?
                                </p>
                                <p class="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
                                    Use as credenciais fornecidas pelo pesquisador responsável. Sua participação é
                                    voluntária e os dados são tratados conforme a LGPD.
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
    email = '';
    password = '';

    loading = signal(false);
    errorMessage = signal('');

    canSubmit(): boolean {
        return this.email.trim().length > 0 && this.password.length >= 6;
    }

    submit(): void {
        if (!this.canSubmit()) return;
        this.loading.set(true);
        this.errorMessage.set('');

        // TODO: substituir pela chamada HTTP real de autenticação
        setTimeout(() => {
            this.loading.set(false);
            // Simulação de erro para demo:
            // this.errorMessage.set('E-mail ou senha incorretos. Tente novamente.');
        }, 1200);
    }

    readonly metrics = [
        {
            label: 'Histórias analisadas',
            value: '152 avaliações',
            icon: 'pi-send',
            iconBg: 'bg-sky-500/20',
            iconColor: 'text-sky-400',
            badge: '↑ 12%',
            badgeClass: 'bg-emerald-500/20 text-emerald-400'
        },
        {
            label: 'Score médio INVEST',
            value: '78% de qualidade',
            icon: 'pi-chart-line',
            iconBg: 'bg-violet-500/20',
            iconColor: 'text-violet-400',
            badge: '↑ 4%',
            badgeClass: 'bg-emerald-500/20 text-emerald-400'
        },
        {
            label: 'Critérios BDD avaliados',
            value: '430 cenários',
            icon: 'pi-check-square',
            iconBg: 'bg-emerald-500/20',
            iconColor: 'text-emerald-400',
            badge: 'ativo',
            badgeClass: 'bg-primary-500/20 text-primary-400'
        }
    ];
}
