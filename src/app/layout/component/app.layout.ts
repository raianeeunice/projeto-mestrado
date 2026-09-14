import { LayoutService } from '@/app/layout/service/layout.service';
import { LgpdConsentModalComponent } from '@/app/pages/lgpd/lgpd-consent-modal';
import { OnboardingComponent } from '@/app/pages/onboarding/onboarding';
import { PostUsageComponent } from '@/app/pages/post-usage/post-usage.component';
import { LgpdConsentService } from '@/app/pages/service/lgpd-consent.service';
import { OnboardingService } from '@/app/pages/service/onboarding.service';
import { SessionService } from '@/app/pages/service/session.service';
import { AuthService } from '@/core/auth/auth.service';
import { NgClass } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppFooter } from './app.footer';
import { AppSidebar } from './app.sidebar';
import { AppTopbar } from './app.topbar';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [
        AppTopbar,
        AppSidebar,
        RouterModule,
        AppFooter,
        OnboardingComponent,
        PostUsageComponent,
        LgpdConsentModalComponent,
        NgClass
    ],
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

        @if (auth.user() && dataLoaded()) {
            @if (onboarding.shouldShowOnboarding()) {
                <app-onboarding />
            } @else if (onboarding.shouldRequestConsent() && !lgpd.hasDecided()) {
                <app-lgpd-consent-modal />
            } @else if (session.shouldShowPostUsage()) {
                <app-post-usage />
            }
        }
    `
})
export class AppLayout {
    readonly layoutService = inject(LayoutService);
    readonly auth = inject(AuthService);
    readonly onboarding = inject(OnboardingService);
    readonly lgpd = inject(LgpdConsentService);
    readonly session = inject(SessionService);

    readonly dataLoaded = computed(() => this.onboarding.loaded() && this.lgpd.loaded());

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

    constructor() {
        effect(() => {
            const state = this.layoutService.layoutState();
            document.body.classList.toggle('blocked-scroll', state.mobileMenuActive);
        });

        effect(() => {
            const user = this.auth.user();
            if (user) {
                this.loadUserData();
            }
        });
    }

    private loadUserData(): void {
        Promise.all([this.onboarding.loadForUser(), this.lgpd.loadForUser(), this.session.loadForUser()]).catch((err) =>
            console.error('[AppLayout] loadUserData error:', err)
        );
    }
}
