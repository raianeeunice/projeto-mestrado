export interface ScoreItems {
    title: string;
    subtitle: string;
    value: number;
    color: string;
    trend?: number; // positivo = melhora, negativo = piora, ausente = sem dado
}
