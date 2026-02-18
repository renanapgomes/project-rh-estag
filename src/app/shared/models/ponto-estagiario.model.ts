export class PontoEstagiario {
    estagiario: string;
    dia: string;
    horarioEntrada: string;
    horarioSaida: string;
    situacao: string;
    observacao: string;
    checked: boolean;

    constructor(estagiario: string, dia: string, horarioEntrada: string, horarioSaida: string, situacao: string, observacao: string,checked: boolean) {
        this.estagiario = estagiario;
        this.dia = dia;
        this.horarioEntrada = horarioEntrada;
        this.horarioSaida = horarioSaida;
        this.situacao = situacao;
        this.observacao = observacao;
        this.checked = checked;
    }
}
