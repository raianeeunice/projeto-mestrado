import { AuthService } from '@/core/auth/auth.service';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterModule],
    template: `<router-outlet />`
})
export class AppComponent implements OnInit {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    async ngOnInit(): Promise<void> {
        const user = await this.auth.handleRedirectResult();
        if (user) {
            await this.router.navigateByUrl('/analyze-user-story');
        }
    }
}
