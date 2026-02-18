export class SituacaoAcademica {
  id?: number | null;
  idDocumento?: number;
  documento?: string;
  semestre?: number;
  idFormacaoAcademica!: number;
  arquivoNome?: string | null;
  situacao?: string | null;
  dataEnvio?: Date | null;
  dataHomologado?: Date | null;
  titulo?: string | null;

  constructor({
    idFormacaoAcademica = 0,
    semestre = 0,
    idDocumento = 0,
    documento = null,
    arquivoNome = null,
    situacao = null,
    dataEnvio = null,
    dataHomologado = null,
    titulo = null,
    id = 0,
  }: {
    idFormacaoAcademica?: number;
    semestre?: number;
    idDocumento?: number;
    arquivoNome?: string | null;
    situacao?: string | null;
    dataEnvio?: Date | null;
    dataHomologado?: Date | null;
    titulo?: string | null;
    documento?: string | null;
    id?: number;
  }) {
    this.idFormacaoAcademica = idFormacaoAcademica;
    this.semestre = semestre;
    this.idDocumento = idDocumento;
    this.arquivoNome = arquivoNome;
    this.situacao = situacao;
    this.dataEnvio = dataEnvio;
    this.dataHomologado = dataHomologado;
    this.titulo = titulo;
    this.id = id;
  }
}
