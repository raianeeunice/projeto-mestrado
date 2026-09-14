export type ConsentStatus = 'granted' | 'declined';

export interface ConsentRecord {
    status: ConsentStatus;
    decidedAt: string;
    version: string;
}
