import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(
            appRoutes,
            withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
            withEnabledBlockingInitialNavigation()
        ),
        provideHttpClient(withFetch()),
        provideZonelessChangeDetection(),
        providePrimeNG({
            theme: {
                preset: definePreset(Aura, {
                    semantic: {
                        primary: {
                            50: '{cyan.50}',
                            100: '{cyan.100}',
                            200: '{cyan.200}',
                            300: '{cyan.300}',
                            400: '{cyan.400}',
                            500: '{cyan.500}',
                            600: '{cyan.600}',
                            700: '{cyan.700}',
                            800: '{cyan.800}',
                            900: '{cyan.900}',
                            950: '{cyan.950}'
                        }
                    }
                }),
                options: { darkModeSelector: '.app-dark' }
            }
        })
    ]
};
