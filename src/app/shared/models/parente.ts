export class Parente {
    nome?: string;
    nascimento?: string;
    parentesco?: string;
    dedutivel?: boolean;

    getDedutivelAsString(): string {
        return this.dedutivel ? 'Sim' : 'Não';
    }
}
