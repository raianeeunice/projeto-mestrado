import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LgpdConsentService } from '../pages/service/lgpd-consent.service';


export const dataConsentGuard: CanActivateFn = () => {
    const consent = inject(LgpdConsentService);
    const router = inject(Router);

    if (consent.isGranted()) {
        return true;
    }

    return router.createUrlTree(['/auth/access']);
};
