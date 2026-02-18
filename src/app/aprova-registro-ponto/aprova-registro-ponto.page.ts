import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController, ToastController, ModalController } from '@ionic/angular';
import { RegistroPontoService } from '../services/registro-ponto.service';
import { GerenciaRegistroPontoService } from '../services/gerencia-registro-ponto.service';
import { PreencherCamposModalComponent } from './preencher-campos-modal/preencher-campos-modal.component'; 
import { EventosService } from '../services/eventos.service';
import { CargosGerenciaService } from '../services/cargos-gerencia.service';
import * as XLSX from 'xlsx';
import { Cargo } from '../shared/models/cargo';


@Component({
  selector: 'app-aprova-registro-ponto',
  templateUrl: './aprova-registro-ponto.page.html',
  styleUrls: ['./aprova-registro-ponto.page.scss'],
})
export class AprovaRegistroPontoPage implements OnInit {
  idServidor: number = -1;  
  diasDoMes: any[] = [];
  mesAtual: string = '';
  anoAtual: number = 0;
  ano: number=-1;
  mes: number=-1;
  nome: string = '';
  estrutura: string = '';
  nomeMes: string='';  

  frequencias: any[] = [];
  eventosDoMes: any[] = [];
  cargos: Cargo[] = [];

  // Variáveis para os alerts
  showConfirmAlert = false;
  showNoLancadosAlert = false;
  qtdLancados = 0;

   alertButtons = [
    {
      text: 'Cancelar',
      role: 'cancel'
    },
    {
      text: 'Sim',
      handler: () => {
        this.executarHomologarLote();
      }
    }
  ];

  readonly OCORRENCIAS_TRAVAR_TUDO = [
    'Férias Proporcionais Estagiário/a - Lei 11788/08',
    'Falta Injustificada',
    'Falta Justificada',
    'FOLGA JUSTIÇA ELEITORAL ESTAGIÁRIO'
  ];

  constructor(private route: ActivatedRoute, private navCtrl: NavController,
    private toastController: ToastController, private router: Router,
    private registroService: RegistroPontoService,
    private gerenciaRegistroPontoService: GerenciaRegistroPontoService, 
    private modalController:ModalController,
    private eventosService: EventosService,
    private cargosGerenciaService: CargosGerenciaService) { }

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state;

    if (state) {
      this.idServidor = state['idServidor'];
      this.ano = state['ano'];
      this.mes=state['mes'];
      this.nome= state['nome'];
      this.estrutura = state['estrutura'];
    } else {
      console.log('Nenhum parâmetro encontrado.');
    }
       
    this.nomeMes = this.getNomeDoMes(this.mes-1);

    this.gerarDiasDoMes();
    this.carregarFrequencias();
    this.obterEProcessarEventos();
    this.carregarCargos();
  }

  getNomeDoMes(index: number): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return meses[index];
  }

  gerarDiasDoMes() {
    const diasNoMes = new Date(this.ano, this.mes, 0).getDate();
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const nomesDosDias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

    this.diasDoMes = [];
    for (let i = 1; i <= diasNoMes; i++) {
      const data = new Date(this.ano, this.mes-1, i);
  
      const diaDaSemana = nomesDosDias[data.getDay()];
      const eFinalDeSemana = data.getDay() === 0 || data.getDay() === 6;
      const dataInicio = new Date();
      dataInicio.setFullYear(dataInicio.getFullYear() - 1);
      const dataTermino = new Date();
      dataTermino.setFullYear(dataTermino.getFullYear() + 1);
      const desabilitado = eFinalDeSemana || data < dataInicio || data > hoje || data >= dataTermino;
      const horaEntrada = null;
      const horaSaida = null;
      const situacao = 'Não lançado';
      let observacao = '';
      let observacaoInicial = '';
      let justificativa = '';
      if (eFinalDeSemana) {
        observacao = 'Final de semana';
      }
      const id = '';
      this.diasDoMes.push({ id, dia: i, diaDaSemana, eFinalDeSemana, horaEntrada, horaSaida, desabilitado, situacao, observacao, observacaoInicial, justificativa, afastamentoTotal: false });
    }
  }

  carregarFrequencias() {
       // Garante que o mês tenha dois dígitos, adicionando um '0' na frente se for menor que 10.
  const mesFormatado = this.mes < 10 ? `0${this.mes}` : `${this.mes}`;

  // Concatena o ano e o mês formatado
  const anoMesString = `${this.ano}${mesFormatado}`;

    
    this.gerenciaRegistroPontoService.listarFrequencia( anoMesString, this.idServidor).subscribe(
      frequencias => {
        this.atualizarDiasDoMesComFrequencias(frequencias);
      },
      error => {
        console.error('Erro ao obter frequências:', error);
      }
    );
  }

  private atualizarDiasDoMesComFrequencias(frequencias: any[]) {
    frequencias.forEach(frequencia => {
      const dataFrequencia = new Date(frequencia.data);
      dataFrequencia.setDate(dataFrequencia.getDate() + 1);
      const diaFrequencia = dataFrequencia.getDate();
      const mesFrequencia = dataFrequencia.getMonth();
      const anoFrequencia = dataFrequencia.getFullYear();

      if ((this.mes-1) === mesFrequencia && this.ano === anoFrequencia) {
        const dia = this.diasDoMes.find(d => d.dia === diaFrequencia);

        if (dia) {
          dia.id = frequencia.id
          dia.horaEntrada = frequencia.horarioEntrada;
          dia.horaSaida = frequencia.horarioSaida;
          dia.situacao = frequencia.situacao;
          dia.observacao = (frequencia.tipoOcorrencia || '').trim();
          dia.modeloTrabalho=frequencia.modeloTrabalho;
          dia.observacaoInicial = dia.observacao;
          dia.justificativa = frequencia.justificativa;

          const nomeEventoNormalizado = dia.observacao.toUpperCase();
          const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
            .map(o => o.toUpperCase().trim())
            .some(base => nomeEventoNormalizado.startsWith(base));
          if (ehAfastamentoTotal) {
            dia.desabilitado = true;
            dia.afastamentoTotal = true;
          }
        }
      }
    });
  }

  private obterEProcessarEventos() {
    const dataInicio = this.ano + '-' + this.mes.toString().padStart(2, '0') + '-01';
    const dataFim = this.ano + '-' + this.mes.toString().padStart(2, '0') + '-' + new Date(this.ano, this.mes, 0).getDate().toString().padStart(2, '0');

    this.eventosService.getEventosCalendarioGerencia(this.idServidor, dataInicio, dataFim).subscribe(
      eventos => {
        this.eventosDoMes = eventos || [];
        this.processarEventos(eventos);
      },
      error => {
        console.log(error);
      }
    );
  }

  private processarEventos(eventos: any[]) {
    if (!eventos || eventos.length === 0) return;

    let dataFimEstagio: Date | null = null;

    // Verificar se há o evento "Data Fim do Estágio"
    eventos.forEach(evento => {
    if (!evento || !evento.dataInicio || !evento.dataFim) return;

    if (evento.nomeEvento === 'Data Fim do Estágio') {
      dataFimEstagio = new Date(evento.dataFim);
      dataFimEstagio.setHours(0, 0, 0, 0);
    }
  });

    eventos.forEach(evento => {
      if (!evento || !evento.dataInicio || !evento.dataFim) return;

      const dataInicioEvento = new Date(evento.dataInicio);
      const dataFimEvento = new Date(evento.dataFim);

      dataInicioEvento.setHours(0, 0, 0, 0);
      dataFimEvento.setHours(0, 0, 0, 0);

      for (let i = 1; i <= new Date(this.ano, this.mes, 0).getDate(); i++) {
        const dataDia = new Date(this.ano, this.mes - 1, i);
        dataDia.setHours(0, 0, 0, 0);

         // Desabilitar dias posteriores à Data Fim do Estágio
        if (dataFimEstagio && dataDia > dataFimEstagio) {
          const dia = this.diasDoMes.find(d => d.dia === i);
          if (dia) {
            dia.desabilitado = true;
            dia.observacao = dia.observacao || 'Após término do estágio';
            dia.afastamentoTotal = true;
          }
          continue;
        }

        if (dataDia >= dataInicioEvento && dataDia <= dataFimEvento) {
          const dia = this.diasDoMes.find(d => d.dia === i);
          if (dia) {
            const nomeEvento = (evento.nomeEvento || '').trim();
            const nomeEventoNormalizado = nomeEvento.toUpperCase();

            const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
              .map(o => o.toUpperCase().trim())
              .some(base => nomeEventoNormalizado.startsWith(base));

            if (ehAfastamentoTotal) {
              dia.desabilitado = true;
              dia.afastamentoTotal = true;
              dia.observacao = nomeEvento;
              continue;
            }

            if (dia.afastamentoTotal) {
              continue;
            }

            if (evento.tipo === 4 || (evento.tipo === 1 && evento.nomeEvento.startsWith('ATIVIDADE PRESENCIAL'))) {
              if (evento.nomeEvento !== 'Data Fim do Estágio') {
                dia.desabilitado = true;
              }
              dia.observacao = dia.observacao || nomeEvento;
            } else {
              dia.observacao = dia.observacao || nomeEvento;
            }
          }
        }
      }
    });
  }

  campoOcorrenciaDesabilitado(dia: any): boolean {
    if (!dia) return false;
    if (dia.afastamentoTotal) return true;

    const valor = (dia.observacao || '').trim().toUpperCase();
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
      .map(o => o.toUpperCase().trim())
      .some(base => valor.startsWith(base));

    return ehAfastamentoTotal;
  }

  horarioDesabilitado(dia: any): boolean {
    if (!dia) return !!dia?.desabilitado;
    if (dia.afastamentoTotal) return true;

    const valor = (dia.observacao || '').trim().toUpperCase();
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
      .map(o => o.toUpperCase().trim())
      .some(base => valor.startsWith(base));

    if (ehAfastamentoTotal) return true;

    return dia.desabilitado;
  }

  botoesAcaoDesabilitados(dia: any): boolean {
    if (!dia) return !!dia?.desabilitado;
    if (dia.afastamentoTotal) return true;

    const valor = (dia.observacao || '').trim().toUpperCase();
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
      .map(o => o.toUpperCase().trim())
      .some(base => valor.startsWith(base));

    if (ehAfastamentoTotal) return true;

    return dia.desabilitado;
  }

  goBack() {

    this.navCtrl.back();

  }

  mostrarMensagemCampoDesabilitado(dia: any) {

  }

  mesParaNumero(mesLiteral: string): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const mesNum = meses.indexOf(mesLiteral) + 1;
    return mesNum.toString();
  }

  async exibirMensagem(mensagem: string, tipo: 'sucesso' | 'erro') {
    const cor = tipo === 'sucesso' ? 'success' : 'danger';
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 3000,
      position: 'bottom',
      color: cor
    });

    toast.present();
  }

  validarHorario(dia: any) {

    const entradaVazia = !dia.horaEntrada;
    const saidaVazia = !dia.horaSaida;

    if (entradaVazia && saidaVazia) {
      this.exibirMensagem('ATENÇÃO: É necessário preencher os campos: Horário de Entrada e Horário de Saída.', 'erro');
      return false;
    }

    const agora = new Date();
    agora.setSeconds(0, 0);

    if (dia.horaEntrada && new Date(`1970-01-01T${dia.horaEntrada}`) > agora) {
      this.exibirMensagem("ATENÇÃO: Não é possível realizar apontamentos futuros de horas para Horário entrada.", 'erro');
      dia.horaEntrada = null;
      return;
    }

    if (dia.horaSaida && new Date(`1970-01-01T${dia.horaSaida}`) > agora) {
      this.exibirMensagem("ATENÇÃO: Não é possível realizar apontamentos futuros de horas para Horário saída.", 'erro');
      dia.horaSaida = null;
      return;
    }

    if (dia.horaEntrada && dia.horaSaida && new Date(`1970-01-01T${dia.horaSaida}`) <= new Date(`1970-01-01T${dia.horaEntrada}`)) {
      this.exibirMensagem("ATENÇÃO: Horário de saída deve ser posterior à entrada.", 'erro');
      dia.horaSaida = null;
      return;
    }

    return true;
  }

  finalDeSemana(dia: any)
  {
    if (dia.diaDaSemana=='Sábado' || dia.diaDaSemana == 'Domingo')
      return true;

    return false;
  }

  /**
   * Verifica se o usuário possui cargo de diretor.
   */
  private verificarSeEDiretor(): boolean {
    return this.cargos.some(cargo => 
      cargo.nome && cargo.nome.toLowerCase().includes('diretor')
    );
  }

  /**
   * Verifica se já passou do 5º dia útil do mês vigente
   * Considera apenas dias úteis (excluindo finais de semana e feriados)
   */
  private verificarLimiteQuintoDiaUtil(): boolean {
    const hoje = new Date();
    const mesVigente = hoje.getMonth();
    const anoVigente = hoje.getFullYear();
    const mesSendoHomologado = this.mes - 1; // this.mes é 1-based, converter para 0-based
    const anoSendoHomologado = this.ano;
    
    // Se está homologando o mês vigente, não há restrição de prazo
    if (mesSendoHomologado === mesVigente && anoSendoHomologado === anoVigente) {
      return false; // Permite homologação do mês vigente
    }
    
    // Se está homologando mês anterior, verifica o limite do 5º dia útil do mês vigente
    const primeiroDiaDoMesVigente = new Date(anoVigente, mesVigente, 1);
    
    // Conta os dias úteis do mês vigente até hoje
    let diasUteis = 0;
    const dataAtual = new Date(primeiroDiaDoMesVigente);
    
    while (dataAtual <= hoje && dataAtual.getMonth() === mesVigente) {
      const diaDaSemana = dataAtual.getDay();
      
      // Verifica se é dia útil (segunda a sexta)
      if (diaDaSemana >= 1 && diaDaSemana <= 5) {
        // Verifica se o dia é feriado
        const ehFeriado = this.verificarSeEhFeriado(dataAtual);
        
        if (!ehFeriado) {
          // Se chegou até aqui, é um dia útil (não é final de semana nem feriado)
          diasUteis++;
        }
      }
      
      dataAtual.setDate(dataAtual.getDate() + 1);
    }
    
    return diasUteis > 5;
  }

  /**
   * Verifica se uma data específica é feriado baseado nos eventos do mês
   */
  private verificarSeEhFeriado(data: Date): boolean {
    if (!this.eventosDoMes || this.eventosDoMes.length === 0) {
      return false;
    }

    const dataFormatada = data.toISOString().split('T')[0]; // Formato YYYY-MM-DD
    
    return this.eventosDoMes.some(evento => {
      if (!evento || !evento.dataInicio || evento.tipo !== 4) {
        return false;
      }
      
      const dataInicioEvento = new Date(evento.dataInicio);
      const dataFimEvento = new Date(evento.dataFim || evento.dataInicio);
      
      dataInicioEvento.setHours(0, 0, 0, 0);
      dataFimEvento.setHours(0, 0, 0, 0);
      data.setHours(0, 0, 0, 0);
      
      return data >= dataInicioEvento && data <= dataFimEvento;
    });
  }

  /**
   * Carrega os cargos do usuário usando o serviço de gerência.
   */
  private carregarCargos(): void {
    this.cargosGerenciaService.getCargosPorServidorId().subscribe(
      (cargos: Cargo[]) => {
        this.cargos = cargos || [];
      },
      error => {
        console.error('Erro ao carregar cargos:', error);
        this.cargos = [];
      }
    );
  }

  homologar(dia: any){
    if (this.verificarLimiteQuintoDiaUtil() && !this.verificarSeEDiretor()) {
      this.exibirMensagem('Não foi possível homologar, pois o limite para homologação é até o 5º dia útil.', 'erro');
      return;
    }

    this.gerenciaRegistroPontoService.homologar(dia.id).subscribe(
      eventos => {
        this.exibirMensagem('Homologado com sucesso.', 'sucesso');
        this.carregarFrequencias();
      },
      error => {
        // Captura a mensagem de erro específica do backend
        let mensagemErro = 'Erro ao homologar';
        
        // Verifica se o erro tem a estrutura esperada com array de erros
        if (error.error && error.error.erros && Array.isArray(error.error.erros) && error.error.erros.length > 0) {
          mensagemErro = error.error.erros[0].mensagem || mensagemErro;
        } else if (error.error && error.error.message) {
          // Se o backend retornou uma mensagem específica
          mensagemErro = error.error.message;
        } else if (error.error && typeof error.error === 'string') {
          // Se o erro é uma string direta
          mensagemErro = error.error;
        } else if (error.message) {
          // Se há uma mensagem de erro padrão
          mensagemErro = error.message;
        }
        
        this.exibirMensagem(mensagemErro, 'erro');
      }
    );
  }
  

  naoHomologar(dia: any){
    if (this.verificarLimiteQuintoDiaUtil() && !this.verificarSeEDiretor()) {
      this.exibirMensagem('Não foi possível "Não homologar", pois o limite é até o 5º dia útil .', 'erro');
      return;
    }


    this.gerenciaRegistroPontoService.naoHomologar(dia.id).subscribe(
      eventos => {
        this.exibirMensagem('Registro alterado para não Homologado.', 'sucesso');
        this.carregarFrequencias();
      },
      error => {
        this.exibirMensagem('Erro ao não homologar', 'erro');
      }
    );
  }

  homologarLote() {
    const lancados = this.diasDoMes.filter(d => d.situacao === 'Lançado');
    this.qtdLancados = lancados.length;

    if (this.qtdLancados > 0) {
      this.showConfirmAlert = true;
    } else {
      this.showNoLancadosAlert = true;
    }
  }

  executarHomologarLote() {

   if (this.verificarLimiteQuintoDiaUtil() && !this.verificarSeEDiretor()) {
      this.exibirMensagem('Não foi possível homologar, pois o limite para homologação é até o 5º dia útil.', 'erro');
      return;
    }

    const idServidor = this.idServidor;
    const anoMes = `${this.ano}${this.mes.toString().padStart(2, '0')}`;

    this.gerenciaRegistroPontoService.homologarLote(idServidor, anoMes).subscribe({
      next: (response) => {
        this.exibirMensagem('Homologado em lote com sucesso.', 'sucesso');
        this.carregarFrequencias();
      },
      error: (err) => {
        console.error('Erro ao homologar lote', err);
      }
    });
  }


  async editar(dia: any){
    const modal = await this.modalController.create({
      component: PreencherCamposModalComponent,
      componentProps: {dia: dia, idServidor: this.idServidor, ano: this.ano, mes: this.mes},
      cssClass: 'preenche-campo-modal'
    });
    await modal.present();

    const { data, role } = await modal.onDidDismiss();
    const dadosRecebidos = { data, role };

    if (role === 'salvar') {
      console.log('Valores informados:', data.campo1, data.campo2);
      this.carregarFrequencias();
    }
  }

exportarParaExcel() {
  const dadosExportacao = this.diasDoMes.map(dia => ({
    'Data': dia.dia < 10 ? `0${dia.dia}/${this.mes}/${this.ano}` : `${dia.dia}/${this.mes}/${this.ano}`,
    'Dia da Semana': dia.diaDaSemana,
    'Horário Entrada': dia.horaEntrada || '',
    'Horário Saída': dia.horaSaida || '',
    'Tipo de Ocorrência': dia.observacao || '',
    'Modalidade': dia.modeloTrabalho || '',
    'Situação': dia.situacao || '',
    'Justificativa': dia.justificativa || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(dadosExportacao);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Folha de Ponto');
  
  worksheet['!cols'] = [
    { wch: 15 }, // Data
    { wch: 20 }, // Dia da Semana
    { wch: 15 }, // Horário Entrada
    { wch: 15 }, // Horário Saída
    { wch: 30 }, // Tipo de Ocorrência
    { wch: 15 }, // Modalidade
    { wch: 15 }, // Situação
    { wch: 40 }  // Justificativa
  ];

  // Gerar o arquivo Excel e criar um link para download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Folha_Ponto_${this.nome}_${this.nomeMes}_${this.ano}.xlsx`;
  link.click();
  window.URL.revokeObjectURL(url);
}

}
