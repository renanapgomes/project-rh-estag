export class Supervisor {
    nome!: string;
    dataInicio!: string;
    dataFim!: string;
    principal?: boolean;

    getPrincipalAsString(): string {
        return this.principal ? 'Sim' : 'Não';
    }
}
