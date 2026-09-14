import { ConsentStatus } from '@/app/models/lgpd-consent.model';
import { Component, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-lgpd-consent-modal',
    standalone: true,
    imports: [ButtonModule],
    template: `
        <div class="fixed inset-0 z-1000 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 py-6">
            <div
                class="relative w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-surface-900 rounded-2xl shadow-2xl overflow-hidden"
            >
                <!-- Cabeçalho -->
                <div class="shrink-0 px-6 pt-6 pb-4 border-b border-surface-200 dark:border-surface-700">
                    <div class="flex items-center gap-3">
                        <span class="text-2xl">🔒</span>
                        <div>
                            <h2 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                                Podemos salvar os dados desta análise?
                            </h2>
                            <p class="text-base text-surface-500 dark:text-surface-400">
                                Sua privacidade é importante para nós — leia com atenção antes de decidir.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Conteúdo com scroll -->
                <div class="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
                    <div
                        class="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800"
                    >
                        <p class="text-base font-semibold text-primary-900 dark:text-primary-200 mb-2">
                            O que salvamos, exatamente:
                        </p>
                        <ul
                            class="text-base text-primary-900 dark:text-primary-200 leading-relaxed list-disc pl-5 space-y-1"
                        >
                            <li>O identificador (ID) gerado para a história de usuário</li>
                            <li>O título da história de usuário</li>
                            <li>O resultado da avaliação (análise) gerado pela ferramenta</li>
                        </ul>
                        <p class="text-base text-primary-900 dark:text-primary-200 leading-relaxed mt-2">
                            Nenhum outro dado é coletado. Não pedimos nome, e-mail ou qualquer identificação pessoal
                            para essa finalidade.
                        </p>
                    </div>

                    <div
                        class="p-4 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700"
                    >
                        <p class="text-base font-semibold text-surface-800 dark:text-surface-200 mb-1.5">
                            Para que usamos
                        </p>
                        <p class="text-base text-surface-600 dark:text-surface-400 leading-relaxed">
                            Os dados são utilizados
                            <strong>exclusivamente para fins de pesquisa acadêmica</strong> (mestrado — UFS), com o
                            objetivo de avaliar a qualidade das análises geradas pela ferramenta. Nada é divulgado
                            publicamente, vendido ou compartilhado com terceiros.
                        </p>
                    </div>

                    <div
                        class="p-4 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700"
                    >
                        <p class="text-base font-semibold text-surface-800 dark:text-surface-200 mb-1.5">
                            Seus direitos, conforme a LGPD (Lei nº 13.709/2018)
                        </p>
                        <ul
                            class="text-base text-surface-600 dark:text-surface-400 leading-relaxed list-disc pl-5 space-y-1"
                        >
                            <li>Sua participação é voluntária e baseada no seu consentimento (Art. 7º, I)</li>
                            <li>Você pode revogar essa autorização a qualquer momento (Art. 8º, §5º)</li>
                            <li>Você pode solicitar acesso, correção ou eliminação dos dados salvos (Art. 18)</li>
                            <li>
                                Se você não permitir, a ferramenta continua funcionando normalmente — apenas o histórico
                                de análises salvas fica indisponível
                            </li>
                        </ul>
                    </div>

                    <div class="flex items-start gap-2 text-base text-surface-400">
                        <span class="mt-0.5">🛡</span>
                        <p>
                            Sua decisão fica salva neste dispositivo e esta modal não será exibida novamente, a menos
                            que você opte por revisá-la.
                        </p>
                    </div>
                </div>

                <!-- Rodapé -->
                <div
                    class="shrink-0 px-6 py-4 border-t border-surface-200 dark:border-surface-700 flex flex-col-reverse sm:flex-row items-center justify-end gap-3"
                >
                    <button
                        pButton
                        type="button"
                        label="Não permitir"
                        severity="secondary"
                        [text]="true"
                        (click)="decline()"
                    ></button>
                    <button
                        pButton
                        type="button"
                        label="Permitir e salvar"
                        icon="pi pi-check"
                        (click)="accept()"
                    ></button>
                </div>
            </div>
        </div>
    `
})
export class LgpdConsentModalComponent {
    readonly decided = output<ConsentStatus>();

    accept(): void {
        this.decided.emit('granted');
    }

    decline(): void {
        this.decided.emit('declined');
    }
}
