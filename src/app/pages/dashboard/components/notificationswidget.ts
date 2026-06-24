import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';

@Component({
    standalone: true,
    selector: 'app-notifications-widget',
    imports: [ButtonModule, MenuModule],
    template: `<div class="card">
        <div class="flex items-center justify-between mb-6">
            <div class="font-semibold text-xl">Principais Problemas Detectados</div>
        </div>

        <ul class="p-0 mx-0 mt-0 mb-6 list-none">
            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-900 dark:text-surface-0 leading-normal">38% das histórias não são estimáveis </span>
            </li>

            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-700 dark:text-surface-100 leading-normal">Your request for withdrawal of </span>
            </li>

            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-900 dark:text-surface-0 leading-normal">Keyser Wick </span>
            </li>

            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-900 dark:text-surface-0 leading-normal">Jane Davis </span>
            </li>

            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-900 dark:text-surface-0 leading-normal">Your revenue has increased by .</span>
            </li>

            <li class="flex items-center py-2 border-b border-surface">
                <span class="text-lg text-surface-900 dark:text-surface-0 leading-normal">users have added your products to their wishlist.</span>
            </li>
        </ul>
    </div>`
})
export class NotificationsWidget {
    items = [
        { label: 'Add New', icon: 'pi pi-fw pi-plus' },
        { label: 'Remove', icon: 'pi pi-fw pi-trash' }
    ];
}
