import { LgpdConsentService } from '@/app/pages/service/lgpd-consent.service';
import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model(); track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `
})
export class AppMenu {
    private readonly consent = inject(LgpdConsentService);

    /**
     * Reativo: assim que o usuário responde à modal de consentimento (permitir/não permitir),
     * o menu se atualiza automaticamente, sem precisar recarregar a página.
     */
    readonly model = computed<MenuItem[]>(() => {
        const dataAllowed = this.consent.isGranted();

        const sections: MenuItem[] = [];

        // "Dashboard" só aparece se o usuário permitiu salvar os dados
        if (dataAllowed) {
            sections.push({
                label: 'Página Inicial',
                items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] }]
            });
        }

        const analiseItems: MenuItem[] = [
            {
                label: 'Analisar História de Usuário',
                icon: 'pi pi-fw pi-chart-bar',
                routerLink: ['/analyze-user-story']
            }
        ];

        // "Análises das Histórias de Usuário" (listagem/histórico) também depende do consentimento
        if (dataAllowed) {
            analiseItems.push({
                label: 'Análises das Histórias de Usuário',
                icon: 'pi pi-fw pi-file-check',
                routerLink: ['/table']
            });
        }

        sections.push({ label: 'Análises', items: analiseItems });

        sections.push({
            label: 'Pílulas de conhecimento',
            items: [
                {
                    label: 'Saiba mais sobre Requisitos de Software',
                    icon: 'pi pi-fw pi-book',
                    routerLink: ['/documentation/introduction']
                },
                {
                    label: 'Auth',
                    icon: 'pi pi-fw pi-user',
                    path: '/auth',
                    items: [
                        { label: 'Login', icon: 'pi pi-fw pi-sign-in', routerLink: ['/auth/login'] },
                        { label: 'Error', icon: 'pi pi-fw pi-times-circle', routerLink: ['/auth/error'] },
                        { label: 'Access Denied', icon: 'pi pi-fw pi-lock', routerLink: ['/auth/access'] }
                    ]
                }
            ]
        });

        return sections;
    });
}
