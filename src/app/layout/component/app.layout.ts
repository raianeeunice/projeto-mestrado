import { LayoutService } from '@/app/layout/service/layout.service';
import { OnboardingComponent } from '@/app/pages/onboarding/onboarding.component';
import { OnboardingService } from '@/app/pages/service/onboarding.service';
import { NgClass } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppFooter } from './app.footer';
import { AppSidebar } from './app.sidebar';
import { AppTopbar } from './app.topbar';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [AppTopbar, AppSidebar, RouterModule, AppFooter, OnboardingComponent, NgClass],
    template: `
        <div class="layout-wrapper" [ngClass]="containerClass()">
            <app-topbar />
            <app-sidebar />
            <div class="layout-main-container">
                <div class="layout-main">
                    <router-outlet />
                </div>
                <app-footer />
            </div>
            <div class="layout-mask"></div>
        </div>

        <!-- Onboarding: exibido apenas na primeira visita -->
        @if (showOnboarding()) {
            <app-onboarding (completed)="onOnboardingCompleted()" />
        }
    `
})
export class AppLayout {
    private readonly layoutService = inject(LayoutService);
    private readonly onboardingService = inject(OnboardingService);

    // Expõe o signal do serviço ao template
    readonly showOnboarding = this.onboardingService.shouldShowOnboarding;

    onOnboardingCompleted(): void {
        // O serviço já persiste internamente via save().
        // O signal shouldShowOnboarding atualiza automaticamente.
    }

    constructor() {
        effect(() => {
            const state = this.layoutService.layoutState();
            if (state.mobileMenuActive) {
                document.body.classList.add('blocked-scroll');
            } else {
                document.body.classList.remove('blocked-scroll');
            }
        });
    }

    containerClass = computed(() => {
        const config = this.layoutService.layoutConfig();
        const state = this.layoutService.layoutState();
        return {
            'layout-overlay': config.menuMode === 'overlay',
            'layout-static': config.menuMode === 'static',
            'layout-static-inactive': state.staticMenuDesktopInactive && config.menuMode === 'static',
            'layout-overlay-active': state.overlayMenuActive,
            'layout-mobile-active': state.mobileMenuActive
        };
    });
}
