import { Component } from '@angular/core';

@Component({
    selector: 'app-logo',
    template: `
        <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0">
                <span class="font-mono text-2xl font-black text-white">Q</span>
            </div>
            <div>
                <p class="font-mono text-base font-bold text-primary-500 leading-none">User Story</p>
                <p class="font-mono text-base text-surface-400 leading-none mt-0.5">Quality</p>
            </div>
        </div>
    `
})
export class AppLogo {}
