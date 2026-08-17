import { AnalysisResult } from '@/app/models/analysis.model';
import { Injectable, signal } from '@angular/core';

/**
 * Serviço responsável por carregar e manter o resultado de análise
 * entre a tela de listagem/formulário e a tela de detalhe.
 *
 * Uso:
 *   // Ao navegar da tabela:
 *   this.analysisState.set(row);
 *   this.router.navigate(['/pages/analysis', row.analysisId]);
 *
 *   // Na tela de resultado:
 *   const result = this.analysisState.get();
 *   // Se null (acesso direto pela URL), buscar via HTTP pelo id da rota.
 */
@Injectable({ providedIn: 'root' })
export class AnalysisStateService {

    private readonly _result = signal<AnalysisResult | null>(null);

    set(result: AnalysisResult): void {
        this._result.set(result);
    }

    get(): AnalysisResult | null {
        return this._result();
    }

    clear(): void {
        this._result.set(null);
    }
}
