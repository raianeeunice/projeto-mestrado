import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OnboardingService } from '../pages/service/onboarding.service';

export const onboardingCompletedGuard: CanActivateFn = async () => {
    const onboarding = inject(OnboardingService);
    const router = inject(Router);

    if (!onboarding.loaded()) {
        await onboarding.loadForUser();
    }

    return onboarding.completed() ? true : router.createUrlTree(['/documentation/introduction']);
};
