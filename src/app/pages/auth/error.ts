import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-error',
    standalone: true,
    imports: [ButtonModule, RouterModule],
    template: `
        <div class="error-wrapper">
            <!-- Conteúdo de texto -->
            <div class="content-text">
                <span class="eyebrow">Erro 500</span>
                <h1 class="title">
                    Algo<br />
                    <span class="title-accent">quebrou</span>
                </h1>
                <p class="reason">
                    Ocorreu um erro interno no servidor. Nossa equipe já foi notificada. Tente novamente em alguns
                    instantes.
                </p>
                <div class="actions">
                    <button
                        pButton
                        type="button"
                        label="Tentar novamente"
                        icon="pi pi-refresh"
                        (click)="reload()"
                    ></button>
                    <button
                        pButton
                        type="button"
                        label="Ir ao início"
                        icon="pi pi-home"
                        severity="primary"
                        [text]="true"
                        routerLink="/"
                    ></button>
                </div>
            </div>

            <!-- Ilustração animada -->
            <div class="content-img">
                <div class="scene">
                    <!-- Robô com parafuso solto -->
                    <div class="robot-wrapper">
                        <svg
                            class="robot-svg"
                            viewBox="0 0 220 280"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <!-- Antena -->
                            <line
                                x1="110"
                                y1="10"
                                x2="110"
                                y2="38"
                                stroke="#94a3b8"
                                stroke-width="4"
                                stroke-linecap="round"
                            />
                            <circle cx="110" cy="8" r="7" fill="#1680f9" />
                            <!-- Luz piscando na antena -->
                            <circle cx="110" cy="8" r="5" fill="#74aceb" class="blink" />

                            <!-- Cabeça -->
                            <rect x="60" y="38" width="100" height="78" rx="18" fill="#1e293b" />
                            <!-- Parafuso solto no canto da cabeça -->
                            <circle cx="68" cy="46" r="7" fill="#334155" />
                            <line x1="65" y1="46" x2="71" y2="46" stroke="#94a3b8" stroke-width="2" />
                            <line x1="68" y1="43" x2="68" y2="49" stroke="#94a3b8" stroke-width="2" />

                            <!-- Olho esquerdo — tela com X de erro -->
                            <rect x="72" y="56" width="30" height="26" rx="6" fill="#0f172a" />
                            <line
                                x1="78"
                                y1="62"
                                x2="96"
                                y2="76"
                                stroke="#1680f9"
                                stroke-width="3"
                                stroke-linecap="round"
                            />
                            <line
                                x1="96"
                                y1="62"
                                x2="78"
                                y2="76"
                                stroke="#1680f9"
                                stroke-width="3"
                                stroke-linecap="round"
                            />

                            <!-- Olho direito — tela normal com brilho -->
                            <rect x="118" y="56" width="30" height="26" rx="6" fill="#0f172a" />
                            <circle cx="133" cy="69" r="8" fill="#0ea5e9" opacity="0.9" />
                            <circle cx="137" cy="65" r="3" fill="white" opacity="0.6" />

                            <!-- Boca — linha trêmula de erro -->
                            <path
                                d="M 80 96 Q 88 90 96 96 Q 104 102 112 96 Q 120 90 128 96 Q 136 102 140 96"
                                stroke="#475569"
                                stroke-width="3"
                                stroke-linecap="round"
                                fill="none"
                            />

                            <!-- Pescoço -->
                            <rect x="98" y="116" width="24" height="16" rx="4" fill="#334155" />

                            <!-- Corpo -->
                            <rect x="45" y="132" width="130" height="100" rx="20" fill="#1e293b" />

                            <!-- Painel central com barra de erro -->
                            <rect x="68" y="152" width="84" height="50" rx="10" fill="#0f172a" />
                            <!-- Barra vermelha de progresso de erro -->
                            <rect x="76" y="165" width="68" height="8" rx="4" fill="#1e293b" />
                            <rect x="76" y="165" width="34" height="8" rx="4" fill="#22d3ee" class="progress-pulse" />
                            <!-- Texto de erro no painel -->
                            <rect x="76" y="182" width="50" height="4" rx="2" fill="#334155" />
                            <rect x="76" y="190" width="36" height="4" rx="2" fill="#334155" />

                            <!-- Braço esquerdo caído -->
                            <rect x="15" y="136" width="30" height="18" rx="9" fill="#1e293b" />
                            <rect
                                x="10"
                                y="150"
                                width="18"
                                height="52"
                                rx="9"
                                fill="#1e293b"
                                transform="rotate(20 10 150)"
                            />
                            <!-- Mão esquerda -->
                            <circle cx="10" cy="200" r="10" fill="#334155" transform="rotate(20 10 150)" />

                            <!-- Braço direito levantado (pedindo socorro) -->
                            <rect x="175" y="136" width="30" height="18" rx="9" fill="#1e293b" />
                            <rect
                                x="192"
                                y="130"
                                width="18"
                                height="52"
                                rx="9"
                                fill="#1e293b"
                                transform="rotate(-30 192 130)"
                            />
                            <!-- Mão direita -->
                            <circle cx="210" cy="100" r="10" fill="#334155" transform="rotate(-30 192 130)" />

                            <!-- Pernas -->
                            <rect x="72" y="230" width="28" height="38" rx="10" fill="#1e293b" />
                            <rect x="120" y="230" width="28" height="38" rx="10" fill="#1e293b" />

                            <!-- Pés -->
                            <rect x="65" y="258" width="40" height="16" rx="8" fill="#334155" />
                            <rect x="115" y="258" width="40" height="16" rx="8" fill="#334155" />

                            <!-- Parafuso voando -->
                            <g class="screw-fly">
                                <circle cx="170" cy="52" r="5" fill="#475569" />
                                <line x1="167" y1="52" x2="173" y2="52" stroke="#94a3b8" stroke-width="1.5" />
                                <line x1="170" y1="49" x2="170" y2="55" stroke="#94a3b8" stroke-width="1.5" />
                            </g>

                            <!-- Faíscas -->
                            <g class="sparks">
                                <circle cx="62" cy="130" r="3" fill="#1680f9" />
                                <circle cx="55" cy="140" r="2" fill="#53dfe4" />
                                <circle cx="58" cy="148" r="2.5" fill="#1680f9" />
                            </g>
                        </svg>
                    </div>

                    <!-- Sombra dinâmica -->
                    <div class="robot-shadow"></div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host {
                display: block;
            }

            .error-wrapper {
                display: flex;
                flex-wrap: wrap-reverse;
                align-items: center;
                justify-content: center;
                gap: 4rem;
                min-height: 100vh;
                padding: 3rem 2rem;
                background-color: #0e2133;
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
                font-size: 1rem;
                font-weight: 700;
                letter-spacing: 0.18em;
                text-transform: uppercase;
                color: #22d3ee;
                margin-bottom: 0.5rem;
            }

            .title {
                font-family: ui-monospace, monospace;
                font-size: clamp(3rem, 8vw, 5rem);
                font-weight: 900;
                line-height: 1.05;
                color: #f2f3f7;
                margin: 0 0 1.25rem;
            }

            .title-accent {
                color: #22d3ee;
            }

            .reason {
                font-size: 1.1rem;
                line-height: 1.75;
                color: #f2f3f7;
                margin: 0 0 2rem;
            }

            .actions {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                flex-wrap: wrap;
            }

            /* ── Cena do robô ───────────────────────────────────────────── */

            .content-img {
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .scene {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
            }

            .robot-wrapper {
                animation: wobble 3s ease-in-out infinite;
            }

            .robot-svg {
                width: 220px;
                height: 280px;
                filter: drop-shadow(0 8px 28px rgba(188, 217, 243, 0.2));
                overflow: visible;
            }

            /* Sombra dinâmica sincronizada com o wobble */
            .robot-shadow {
                width: 90px;
                height: 18px;
                background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.22) 0%, transparent 75%);
                border-radius: 50%;
                animation: shadow 3s ease-in-out infinite;
            }

            /* Luz piscando na antena */
            .blink {
                animation: blink 1.1s step-end infinite;
            }

            /* Barra de progresso pulsando */
            .progress-pulse {
                animation: progress-pulse 2s ease-in-out infinite;
            }

            /* Parafuso voando */
            .screw-fly {
                animation: screw-fly 3s ease-in-out infinite;
                transform-origin: 170px 52px;
            }

            /* Faíscas aparecendo */
            .sparks {
                animation: sparks 1.5s ease-in-out infinite;
            }

            /* ── Keyframes ──────────────────────────────────────────────── */

            /* Robô balança levemente e sobe/desce */
            @keyframes wobble {
                0% {
                    transform: translateY(0) rotate(0deg);
                }
                25% {
                    transform: translateY(-10px) rotate(-2deg);
                }
                50% {
                    transform: translateY(-22px) rotate(2deg);
                }
                75% {
                    transform: translateY(-10px) rotate(-1deg);
                }
                100% {
                    transform: translateY(0) rotate(0deg);
                }
            }

            /* Sombra menor e mais transparente quando o robô está no alto */
            @keyframes shadow {
                0% {
                    transform: scaleX(1);
                    opacity: 1;
                }
                50% {
                    transform: scaleX(0.45);
                    opacity: 0.3;
                }
                100% {
                    transform: scaleX(1);
                    opacity: 1;
                }
            }

            /* Luz da antena pisca */
            @keyframes blink {
                0%,
                100% {
                    opacity: 1;
                }
                50% {
                    opacity: 0;
                }
            }

            /* Barra de progresso vai e volta */
            @keyframes progress-pulse {
                0%,
                100% {
                    width: 34px;
                    opacity: 1;
                }
                50% {
                    width: 60px;
                    opacity: 0.6;
                }
            }

            /* Parafuso gira e flutua para cima */
            @keyframes screw-fly {
                0% {
                    transform: translate(0, 0) rotate(0deg);
                    opacity: 1;
                }
                50% {
                    transform: translate(12px, -18px) rotate(180deg);
                    opacity: 0.7;
                }
                100% {
                    transform: translate(0, 0) rotate(360deg);
                    opacity: 1;
                }
            }

            /* Faíscas pulsam */
            @keyframes sparks {
                0%,
                100% {
                    opacity: 1;
                    transform: scale(1);
                }
                50% {
                    opacity: 0.2;
                    transform: scale(0.6);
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

            @media (prefers-color-scheme: dark) {
                .error-wrapper {
                    background-color: #0f172a;
                }
                .title {
                    color: #f8fafc;
                }
                .reason {
                    color: #94a3b8;
                }
                .robot-shadow {
                    background: radial-gradient(ellipse at center, rgba(249, 115, 22, 0.18) 0%, transparent 75%);
                }
            }
        `
    ]
})
export class Error {
    reload(): void {
        window.location.reload();
    }
}
