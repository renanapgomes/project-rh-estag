export class FormacaoAcademica {
    idFormacao?: number;
    instituicao?: string;
    areaFormacao?: string;
    nivelFormacao?: string;
    tipoFormacao?: string;
    situacaoFormacao?: string;
    anoFormacao?: number;
    dataInicioAdicional?: string;
    dataFimAdicional?: string;
    dataDoeAdicional?: string;
    observacoes?: string;
    principal?: boolean;

    formatNivelFormacao() {
        if (this.nivelFormacao?.toLowerCase() === 'mba' || this.nivelFormacao?.toLowerCase() === 'phd') {
            this.nivelFormacao = this.nivelFormacao.toUpperCase();
        }
    }
}
