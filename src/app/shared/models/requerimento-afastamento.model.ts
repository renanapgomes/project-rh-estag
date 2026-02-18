export class RequerimentoAfastamento {
    idMotivoAfastamento!: number
    dataInicio!: Date;
    quantidadeDias!: number;
    idRegistroConcessaoDireito?: number | null;
    argumentacao?: string | null;
    idDocumento?: number | null;

    constructor(
        idMotivoAfastamento: number,
        dataInicio: Date,
        quantidadeDias: number,
        idRegistroConcessaoDireito: number | null,
        argumentacao: string | null,
        idDocumento: number | null
      ) {
        this.idMotivoAfastamento = idMotivoAfastamento;
        this.dataInicio = dataInicio;
        this.quantidadeDias = quantidadeDias;
        this.idRegistroConcessaoDireito = idRegistroConcessaoDireito;
        this.argumentacao = argumentacao;
        this.idDocumento = idDocumento;
      }
    
}
