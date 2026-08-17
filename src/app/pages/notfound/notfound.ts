import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-notfound',
    standalone: true,
    imports: [ButtonModule, RouterModule],
    template: `
        <div class="not-found-wrapper">
            <!-- Conteúdo de texto -->
            <div class="content-text">
                <span class="eyebrow">Erro 404</span>
                <h1 class="title">
                    Ei,<br />
                    <span class="title-accent">Fantasma</span>
                </h1>
                <p class="reason">
                    Não conseguimos encontrar a página que você está procurando. Ela pode ter sido movida ou nunca ter
                    existido por aqui.
                </p>
                <div class="actions">
                    <button
                        pButton
                        type="button"
                        label="Voltar ao início"
                        icon="pi pi-home"
                        routerLink="/"
                        class="btn-home"
                    ></button>
                    <button
                        pButton
                        type="button"
                        label="Voltar"
                        icon="pi pi-arrow-left"
                        severity="secondary"
                        [text]="true"
                        (click)="goBack()"
                    ></button>
                </div>
            </div>

            <!-- Ilustração animada -->
            <div class="content-img">
                <div class="ghost-scene">
                    <div class="ghost-wrapper">
                        <!-- SVG inline do fantasma -->
                        <svg
                            class="ghost-svg"
                            viewBox="0 0 200 240"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <!-- Corpo -->
                            <path
                                d="
                                M 100 20
                                C 55 20 25 55 25 100
                                L 25 200
                                Q 37.5 185 50 200
                                Q 62.5 215 75 200
                                Q 87.5 185 100 200
                                Q 112.5 185 125 200
                                Q 137.5 215 150 200
                                Q 162.5 185 175 200
                                L 175 100
                                C 175 55 145 20 100 20 Z
                            "
                                fill="white"
                                opacity="0.95"
                            />

                            <!-- Olho esquerdo -->
                            <ellipse cx="78" cy="110" rx="14" ry="16" fill="#0f172a" />
                            <ellipse cx="82" cy="105" rx="5" ry="5" fill="white" opacity="0.6" />

                            <!-- Olho direito -->
                            <ellipse cx="122" cy="110" rx="14" ry="16" fill="#0f172a" />
                            <ellipse cx="126" cy="105" rx="5" ry="5" fill="white" opacity="0.6" />

                            <!-- Boca assombrada -->
                            <path
                                d="M 82 140 Q 91 152 100 140 Q 109 128 118 140"
                                stroke="#0f172a"
                                stroke-width="3.5"
                                stroke-linecap="round"
                                fill="none"
                            />

                            <!-- Blush esquerdo -->
                            <ellipse cx="62" cy="128" rx="9" ry="5" fill="#fda4af" opacity="0.5" />
                            <!-- Blush direito -->
                            <ellipse cx="138" cy="128" rx="9" ry="5" fill="#fda4af" opacity="0.5" />

                            <!-- Brilho superior -->
                            <ellipse cx="100" cy="50" rx="28" ry="14" fill="white" opacity="0.4" />
                        </svg>
                    </div>

                    <!-- Sombra dinâmica -->
                    <div class="ghost-shadow"></div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host {
                display: block;
            }

            .not-found-wrapper {
                display: flex;
                flex-wrap: wrap-reverse;
                align-items: center;
                justify-content: center;
                gap: 4rem;
                min-height: 100vh;
                padding: 3rem 2rem;
                background-color: #f1f5f9;
            }

            /* ── Texto ──────────────────────────────────────────────────── */

            .content-text {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                max-width: 340px;
            }

            .eyebrow {
                font-family: ui-monospace, monospace;
                font-size: 0.75rem;
                font-weight: 700;
                letter-spacing: 0.18em;
                text-transform: uppercase;
                color: #0ea5e9;
                margin-bottom: 0.5rem;
            }

            .title {
                font-family: ui-monospace, monospace;
                font-size: clamp(3rem, 8vw, 5rem);
                font-weight: 900;
                line-height: 1.05;
                color: #0f172a;
                margin: 0 0 1.25rem;
            }

            .title-accent {
                color: #0ea5e9;
            }

            .reason {
                font-size: 1rem;
                line-height: 1.75;
                color: #475569;
                margin: 0 0 2rem;
            }

            .actions {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                flex-wrap: wrap;
            }

            /* ── Cena do fantasma ───────────────────────────────────────── */

            .content-img {
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .ghost-scene {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
            }

            .ghost-wrapper {
                animation: float 3s ease-in-out infinite;
            }

            .ghost-svg {
                width: 200px;
                height: 240px;
                filter: drop-shadow(0 8px 24px rgba(14, 165, 233, 0.25));
            }

            /* Sombra dinâmica — escala e opacidade inversas ao float */
            .ghost-shadow {
                width: 80px;
                height: 18px;
                background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.25) 0%, transparent 75%);
                border-radius: 50%;
                animation: shadow 3s ease-in-out infinite;
            }

            /* Float: sobe 48px na metade do ciclo */
            @keyframes float {
                0%,
                100% {
                    transform: translateY(0);
                }
                50% {
                    transform: translateY(-48px);
                }
            }

            /* Sombra: menor e mais transparente quando o fantasma está no alto */
            @keyframes shadow {
                0%,
                100% {
                    transform: scaleX(1);
                    opacity: 1;
                }
                50% {
                    transform: scaleX(0.45);
                    opacity: 0.3;
                }
            }

            /* ── Responsivo ─────────────────────────────────────────────── */

            @media (max-width: 640px) {
                .content-text {
                    align-items: center;
                    text-align: center;
                }
                .actions {
                    justify-content: center;
                }
            }

            /* dark mode */
            @media (prefers-color-scheme: dark) {
                .not-found-wrapper {
                    background-color: #0f172a;
                }
                .title {
                    color: #f8fafc;
                }
                .reason {
                    color: #94a3b8;
                }
                .ghost-shadow {
                    background: radial-gradient(ellipse at center, rgba(14, 165, 233, 0.2) 0%, transparent 75%);
                }
            }
        `
    ]
})
export class NotFound {
    goBack(): void {
        history.back();
    }
}
