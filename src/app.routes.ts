import { Routes } from '@angular/router';
import { dataConsentGuard } from './app/guards/data-consent.guard';
import { onboardingCompletedGuard } from './app/guards/onboarding-consent.guard';
import { AppLayout } from './app/layout/component/app.layout';
import { AnalysisResultComponent } from './app/pages/analyze-user-story-result/analyze-user-story-result';
import { authGuard } from './core/auth/auth.guard';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            {
                path: '',
                redirectTo: '/auth/login',
                pathMatch: 'full'
            },

            {
                path: 'analyze-user-story',
                canActivate: [authGuard, onboardingCompletedGuard],
                loadComponent: () =>
                    import('./app/pages/analyze-user-story/analyze-user-story').then((c) => c.AnalyzeUserStory)
            },

            {
                path: 'dashboard',
                canActivate: [authGuard, onboardingCompletedGuard, dataConsentGuard],
                loadComponent: () => import('./app/pages/dashboard/dashboard').then((c) => c.Dashboard)
            },

            {
                path: 'table',
                canActivate: [authGuard, onboardingCompletedGuard, dataConsentGuard],
                loadComponent: () => import('./app/pages/table-list-results/user-stories-list').then((c) => c.UserStoriesList)
            },

            {
                path: 'documentation',
                canActivate: [authGuard],
                loadChildren: () => import('./app/pages/documentation/documentation.routes')
            },

            {
                path: 'analysis/:id',
                canActivate: [authGuard, onboardingCompletedGuard],
                component: AnalysisResultComponent
            }
        ]
    },

    {
        path: 'notfound',
        loadComponent: () => import('./app/pages/notfound/notfound').then((c) => c.NotFound)
    },

    {
        path: 'auth',
        loadChildren: () => import('./app/pages/auth/auth.routes')
    },

    {
        path: '**',
        redirectTo: '/notfound'
    }
];
