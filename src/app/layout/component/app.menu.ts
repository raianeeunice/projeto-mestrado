import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `
})
export class AppMenu {
    model: MenuItem[] = [];

    ngOnInit() {
        this.model = [
            {
                label: 'Página Inicial',
                items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/'] }]
            },
            {
                label: 'Análises',
                items: [
                    {
                        label: 'Analisar História de Usuário',
                        icon: 'pi pi-fw pi-chart-bar',
                        routerLink: ['/analyze-user-story']
                    },
                    {
                        label: 'Análises das Histórias de Usuário',
                        icon: 'pi pi-fw pi-file-check',
                        routerLink: ['/uikit/table']
                    }
                ]
            },
            {
                label: 'Pílulas de conhecimento',
                items: [
                    {
                        label: 'Saiba mais sobre Requisitos de Software',
                        icon: 'pi pi-fw pi-book',
                        routerLink: ['/documentation/introduction'],
                       
                    },
                    {
                        label: 'Auth',
                        icon: 'pi pi-fw pi-user',
                        path: '/auth',
                        items: [
                            {
                                label: 'Login',
                                icon: 'pi pi-fw pi-sign-in',
                                routerLink: ['/auth/login']
                            },
                            {
                                label: 'Error',
                                icon: 'pi pi-fw pi-times-circle',
                                routerLink: ['/auth/error']
                            },
                            {
                                label: 'Access Denied',
                                icon: 'pi pi-fw pi-lock',
                                routerLink: ['/auth/access']
                            }
                        ]
                    }
                ]
            }
        ];
    }
}
