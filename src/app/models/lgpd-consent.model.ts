export type ConsentStatus = 'granted' | 'declined';

/**
 * Registro local da decisão do usuário sobre o salvamento de dados
 * não sensíveis das histórias de usuário (LGPD, Art. 7º, I — consentimento).
 */
export interface ConsentRecord {
    status: ConsentStatus;
    decidedAt: string;
    /** Versão do texto de consentimento aceito/recusado — permite reabrir a modal se os termos mudarem */
    version: string;
}
