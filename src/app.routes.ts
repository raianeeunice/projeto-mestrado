import { Routes } from '@angular/router';
import { dataConsentGuard } from './app/guards/data-consent.guard';
import { AppLayout } from './app/layout/component/app.layout';
import { AnalysisResultComponent } from './app/pages/analyze-user-story-result/analyze-user-story-result';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { NotFound } from './app/pages/notfound/notfound';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            // Rota inicial: manda direto para o formulário de análise
            { path: '', redirectTo: 'analyze-user-story', pathMatch: 'full' },
            {
                path: 'analyze-user-story',
                loadComponent: () =>
                    import('./app/pages/analyze-user-story/analyze-user-story').then((c) => c.AnalyzeUserStory)
            },
            // Histórico/listagem — só acessível após consentimento LGPD
            { path: 'dashboard', component: Dashboard, canActivate: [dataConsentGuard] },
            {
                path: 'table',
                loadComponent: () => import('./app/pages/table-list-results/tabledemo').then((c) => c.UserStoriesList),
                canActivate: [dataConsentGuard]
            },
            { path: 'documentation', loadChildren: () => import('./app/pages/documentation/documentation.routes') },

            // O resultado de UMA análise específica sempre pode ser visto — o consentimento
            // controla apenas o acesso ao HISTÓRICO salvo (dashboard/listagem), não o
            // resultado que o próprio usuário acabou de gerar nesta sessão.
            { path: 'analysis/:id', component: AnalysisResultComponent }
        ]
    },
    { path: 'notfound', component: NotFound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
