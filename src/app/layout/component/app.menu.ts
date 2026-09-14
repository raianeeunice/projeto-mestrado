import { LgpdConsentService } from '@/app/pages/service/lgpd-consent.service';
import { OnboardingService } from '@/app/pages/service/onboarding.service';
import { AuthService } from '@/core/auth/auth.service';
import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <div class="flex flex-col h-full">
            <ul class="layout-menu flex-1">
                @for (item of model(); track item.label) {
                    @if (!item.separator) {
                        <li app-menuitem [item]="item" [root]="true"></li>
                    } @else {
                        <li class="menu-separator"></li>
                    }
                }
            </ul>

            @if (user; as currentUser) {
                <div
                    class="
                        mt-auto
                        border-t
                        border-surface-200
                        dark:border-surface-700
                        p-3
                    "
                >
                    <div
                        class="
                            flex
                            items-center
                            gap-3
                            p-2
                            rounded-xl
                        "
                    >
                        @if (currentUser.photoURL) {
                            <img
                                [src]="currentUser.photoURL"
                                [alt]="currentUser.displayName || 'Usuário'"
                                class="
                                    w-10
                                    h-10
                                    rounded-full
                                    object-cover
                                    shrink-0
                                "
                            />
                        } @else {
                            <div
                                class="
                                    w-10
                                    h-10
                                    rounded-full
                                    bg-primary-100
                                    dark:bg-primary-900/30
                                    text-primary-600
                                    dark:text-primary-400
                                    flex
                                    items-center
                                    justify-center
                                    font-semibold
                                    shrink-0
                                "
                            >
                                {{ getInitials(currentUser) }}
                            </div>
                        }

                        <div class="flex-1 min-w-0">
                            <p
                                class="
                                    text-base
                                    font-semibold
                                    text-surface-900
                                    dark:text-surface-0
                                    truncate
                                "
                                [title]="currentUser.displayName || currentUser.email || ''"
                            >
                                {{ currentUser.displayName || 'Usuário' }}
                            </p>

                            <p
                                class="
                                    text-base
                                    text-surface-500
                                    dark:text-surface-400
                                    truncate
                                "
                                [title]="currentUser.email || ''"
                            >
                                {{ currentUser.email }}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        class="
                            w-full
                            flex
                            items-center
                            gap-3
                            mt-2
                            px-3
                            py-2
                            rounded-lg
                            text-base
                            text-surface-600
                            dark:text-surface-300
                            hover:bg-surface-100
                            dark:hover:bg-surface-800
                            hover:text-red-600
                            dark:hover:text-red-400
                            transition-colors
                            cursor-pointer
                        "
                        (click)="logout()"
                    >
                        <i class="pi pi-sign-out"></i>

                        <span> Sair </span>
                    </button>
                </div>
            }
        </div>
    `
})
export class AppMenu {
    private readonly consent = inject(LgpdConsentService);
    private readonly onboarding = inject(OnboardingService);
    private readonly authService = inject(AuthService);

    private readonly router = inject(Router);

    readonly user = this.authService.user();

    readonly model = computed<MenuItem[]>(() => {
        const dataAllowed = this.consent.isGranted();
        const onboardingCompleted = this.onboarding.completed();

        const sections: MenuItem[] = [];

        if (!onboardingCompleted) {
            sections.push({
                label: 'Pílulas de conhecimento',
                items: [
                    {
                        label: 'Saiba mais sobre Requisitos de Software',
                        icon: 'pi pi-fw pi-book',
                        routerLink: ['/documentation/introduction']
                    }
                ]
            });

            return sections;
        }

        if (dataAllowed) {
            sections.push({
                label: 'Página Inicial',
                items: [
                    {
                        label: 'Dashboard',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/dashboard']
                    }
                ]
            });
        }

        const analiseItems: MenuItem[] = [
            {
                label: 'Analisar História de Usuário',
                icon: 'pi pi-fw pi-chart-bar',
                routerLink: ['/analyze-user-story']
            }
        ];

        if (dataAllowed) {
            analiseItems.push({
                label: 'Análises das Histórias de Usuário',
                icon: 'pi pi-fw pi-file-check',
                routerLink: ['/table']
            });
        }

        sections.push({
            label: 'Análises',
            items: analiseItems
        });

        sections.push({
            label: 'Pílulas de conhecimento',
            items: [
                {
                    label: 'Saiba mais sobre Requisitos de Software',
                    icon: 'pi pi-fw pi-book',
                    routerLink: ['/documentation/introduction']
                }
            ]
        });

        return sections;
    });

    async logout(): Promise<void> {
        try {
            await this.authService.logout();

            await this.router.navigateByUrl('/auth/login');
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        }
    }

    getInitials(user: { displayName: string | null; email: string | null }): string {
        if (user.displayName) {
            const parts = user.displayName.trim().split(/\s+/);

            if (parts.length >= 2) {
                return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
            }

            return parts[0][0].toUpperCase();
        }

        if (user.email) {
            return user.email[0].toUpperCase();
        }

        return 'U';
    }
}
