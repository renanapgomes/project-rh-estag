import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AlertController, NavController, ToastController } from '@ionic/angular';
import { DadosService } from '../services/dados.service';
import { Estagiario } from '../shared/models/estagiario';
import { CargosService } from '../services/cargos.service';
import { Cargo } from '../shared/models/cargo';
import { EventosService } from '../services/eventos.service';
import { RegistroPontoService } from '../services/registro-ponto.service';
import { Cracha } from '../shared/models/cracha.model';
import { CrachaService } from '../services/cracha.service';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-registro-ponto',
  templateUrl: './registro-ponto.page.html',
  styleUrls: ['./registro-ponto.page.scss'],
})
export class RegistroPontoPage implements OnInit {
  
  hashEstagiario = '018d9fcf-666c-7414-b1ed-249370cfdc23';

  dadosCracha: Cracha = new Cracha();
  cargo?: Cargo;
  mesAtual: string;
  anoAtual: number;
  dataAtual: Date = new Date();
  diasDoMes: any[] = [];
  frequencias: any[] = [];
  dadosCarregados: boolean = false;

  eventosDoMes: any[] = [];

  private cargos: Cargo[] = [];

  readonly OCORRENCIAS_TRAVAR_TUDO = [
    'Férias Proporcionais Estagiário/a - Lei 11788/08',
    'Falta Injustificada',
    'Falta Justificada',
    'FOLGA JUSTIÇA ELEITORAL ESTAGIÁRIO'
  ];
  
  readonly OCORRENCIA_LICENCA_PROVA = 'LICENÇA-PROVA (Redução 50% da Jornada) - Solicitado/Lançado';

  readonly OCORRENCIA_FINAL_DE_SEMANA = ['Final de semana'];

  constructor(
    private navCtrl: NavController,
    private crachaService: CrachaService,
    private eventosService: EventosService,
    private toastController: ToastController,
    private registroService: RegistroPontoService,
    private alertController: AlertController,
    private cargosService: CargosService,
    private changeDetector: ChangeDetectorRef,
  ) {
    const hoje = new Date();
    this.mesAtual = this.getNomeDoMes(hoje.getMonth());
    this.anoAtual = hoje.getFullYear();
  }

  ngOnInit() {
    this.carregarDadosIniciais();
  }

  ionViewDidEnter() {
    this.recarregarDados();
  }

  private carregarDadosIniciais() {
    this.carregarDadosCracha();
    this.carregarEventosCalendario();
    this.carregarFrequencias();
    this.carregarCargos();
  }

  private carregarDadosCracha() {
    this.crachaService.getCrachaDadosPorServidorId().subscribe(
      (dadosCracha: Cracha) => {
        this.dadosCracha = dadosCracha;
        console.log('Dados do crachá carregados:', dadosCracha);
      },
      error => this.apresentarErroValidação(error)
    );
  }

  private carregarEventosCalendario() {
    const dataInicio = `${this.dataAtual.getFullYear()}-${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}-01`;
    const dataFim = `${this.dataAtual.getFullYear()}-${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}-${new Date(this.dataAtual.getFullYear(), this.dataAtual.getMonth() + 1, 0).getDate()}`;

    console.log('Carregando eventos do período:', dataInicio, 'a', dataFim);

    this.eventosService.getEventosCalendario(dataInicio, dataFim).subscribe(
      eventos => {
        console.log('Eventos carregados do servidor:', eventos);
        this.eventosDoMes = eventos || []; // Garantir que nunca seja null/undefined
        this.gerarDiasDoMes();       
      },
      error => {
        console.error('Erro ao carregar eventos:', error);
        this.eventosDoMes = []; // Em caso de erro, usar array vazio
        this.gerarDiasDoMes();
        this.apresentarErroValidação(error);
      }
    );
  }

  private carregarCargos() {
    this.cargosService.getCargosPorServidorId().subscribe(
      cargos => {
        console.log('Cargos carregados:', cargos);
        this.cargos = cargos || [];
        this.gerarDiasDoMes();
      },
      error => {
        console.error('Erro ao carregar cargos:', error);
        this.cargos = [];
        this.gerarDiasDoMes();
      }
    );
  }

calendarForward() {
  this.dataAtual.setMonth(this.dataAtual.getMonth() + 1);
  this.atualizaData();
  this.obterEProcessarEventos().subscribe(() => {
    this.gerarDiasDoMes();
    this.recarregarDados();
  });
}

calendarBack() {
  const novaData = new Date(this.dataAtual);
  novaData.setMonth(novaData.getMonth() - 1);
  const limiteMinimo = new Date(2025, 6, 1);

  if (novaData < limiteMinimo) {
    this.exibirMensagem('Atenção: não é possível acessar folhas de ponto anteriores a Julho de 2025.', 'erro');
    return;
  }

  this.dataAtual = novaData;
  this.atualizaData();
  this.obterEProcessarEventos().subscribe(() => {
    this.gerarDiasDoMes();
    this.recarregarDados();
  });
}

  private atualizaData() {
    this.mesAtual = this.getNomeDoMes(this.dataAtual.getMonth());
    this.anoAtual = this.dataAtual.getFullYear();
  }

  // gerarDiasDoMes() {
  //   const ano = this.dataAtual.getFullYear();
  //   const mes = this.dataAtual.getMonth();
  //   const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  //   const hoje = new Date();
  //   hoje.setHours(0, 0, 0, 0);

  //   const nomesDosDias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

  //   this.diasDoMes = [];

  //   console.log('Gerando dias do mês. Eventos disponíveis:', this.eventosDoMes);

  //   for (let i = 1; i <= diasNoMes; i++) {
  //     const data = new Date(ano, mes, i);
  //     const diaDaSemana = nomesDosDias[data.getDay()];
  //     const eFinalDeSemana = data.getDay() === 0 || data.getDay() === 6;
  //     const dataInicioCracha = this.dadosCracha?.dataInicio ? new Date(this.dadosCracha.dataInicio) : null;
  //     const dataTerminoCracha = this.dadosCracha?.dataTermino ? new Date(this.dadosCracha.dataTermino) : null;
      
  //     let desabilitado = eFinalDeSemana || data > hoje;
      
  //     if (dataInicioCracha && data < dataInicioCracha) {
  //       desabilitado = true;
  //     }
      
  //     if (dataTerminoCracha && data >= dataTerminoCracha) {
  //       desabilitado = true;
  //     }

  //     let modeloTrabalho = '';
  //     let bloquearModalidade = false;

  //     // Verifica modalidade de trabalho (Presencial/Remoto)
  //     if (this.cargos && this.cargos.length > 0) {
  //       for (const cargo of this.cargos) {
  //         const inicio = cargo.dataInicio ? new Date(cargo.dataInicio) : null;
  //         const fim = cargo.dataTermino ? new Date(cargo.dataTermino) : null;

  //         if (inicio && fim && data >= inicio && data <= fim && cargo.modalidadeTrabalho === 'Remoto') {
  //           modeloTrabalho = 'R';
  //           bloquearModalidade = false;
  //           break;
  //         }
  //       }
  //     }

  //     // Busca evento correspondente com validação mais robusta
  //     let evento = null;
  //     if (this.eventosDoMes && this.eventosDoMes.length > 0) {
  //       evento = this.eventosDoMes.find(e => {
  //         if (!e || !e.dataInicio) return false;
          
  //         const dataEvento = new Date(e.dataInicio);
  //         const diaEvento = dataEvento.getDate();
  //         const mesEvento = dataEvento.getMonth();
  //         const anoEvento = dataEvento.getFullYear();
          
  //         return diaEvento === i && mesEvento === mes && anoEvento === ano;
  //       });
  //     }

  //     let observacao = '';
  //     if (evento && evento.nomeEvento) {
  //       observacao = evento.nomeEvento;
  //       console.log(`Dia ${i}: Evento encontrado - ${evento.nomeEvento}`);
  //     } else if (eFinalDeSemana) {
  //       observacao = 'Final de semana';
  //     }

  //     // Lógica de desabilitação baseada nos eventos
  //     if (evento && evento.nomeEvento) {
  //       const nomeEvento = evento.nomeEvento.trim();
  //       const ehLicencaProva = nomeEvento === this.OCORRENCIA_LICENCA_PROVA;
  //       const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.includes(nomeEvento);
        
  //       console.log(`Dia ${i} - Evento: ${nomeEvento}, É Licença-Prova: ${ehLicencaProva}, É Afastamento Total: ${ehAfastamentoTotal}`);
        
  //       if (ehLicencaProva) {
  //         // Para Licença-Prova: habilitar campos de horário, desabilitar descrição, habilitar botão excluir
  //         desabilitado = false;
  //       } else if (ehAfastamentoTotal) {
  //         // Para afastamentos totais: desabilitar tudo
  //         desabilitado = true;
  //       } else {
  //         // Para outros eventos (feriados, suspensões): desabilitar tudo
  //         desabilitado = true;
  //       }
  //     }
      
  //     const diaConfig = {
  //       id: '',
  //       dia: i,
  //       diaDaSemana,
  //       eFinalDeSemana,
  //       desabilitado,
  //       horaEntrada: null,
  //       horaSaida: null,
  //       situacao: 'Não lançado',
  //       observacao,
  //       observacaoInicial: observacao,
  //       justificativa: '',
  //       modeloTrabalho,
  //       bloquearModalidade
  //     };

  //     this.diasDoMes.push(diaConfig);
  //   }

  //   console.log('Dias do mês gerados:', this.diasDoMes);
  // }


  gerarDiasDoMes() {
    const ano = this.dataAtual.getFullYear();
    const mes = this.dataAtual.getMonth();
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
  
    const nomesDosDias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  
    this.diasDoMes = [];

    let dataFimEstagio: Date | null = null;

    // Primeiro, verificar se há o evento "Data Fim do Estágio"
    if (this.eventosDoMes && this.eventosDoMes.length > 0) {
      const eventoFimEstagio = this.eventosDoMes.find(e => e.nomeEvento === 'Data Fim do Estágio');
      if (eventoFimEstagio) {
        dataFimEstagio = new Date(eventoFimEstagio.dataFim);
        dataFimEstagio.setHours(0, 0, 0, 0);
      }
    }
  
    for (let i = 1; i <= diasNoMes; i++) {
      const data = new Date(ano, mes, i);
      const diaDaSemana = nomesDosDias[data.getDay()];
      const eFinalDeSemana = data.getDay() === 0 || data.getDay() === 6;
      const dataInicioCracha = new Date(this.dadosCracha?.dataInicio!);
      const dataTerminoCracha = new Date(this.dadosCracha?.dataTermino!);
  
      let desabilitado = eFinalDeSemana || data < dataInicioCracha || data > hoje || data >= dataTerminoCracha;
      let modeloTrabalho = '';
      let bloquearModalidade = false;

      let destacarHorario = false;

      // Verifica se o dia é a Data Fim do Estágio e se é final de semana
      if (dataFimEstagio) {
        const isDataFimEstagio = data.getTime() === dataFimEstagio.getTime();
        if (isDataFimEstagio && eFinalDeSemana) {
          desabilitado = true;
        } else if (data > dataFimEstagio) {
          desabilitado = true;
        }
      }
  
      // Verifica modalidade de trabalho (Presencial/Remoto)
      for (const cargo of this.cargos) {
        const inicio = cargo.dataInicio ? new Date(cargo.dataInicio) : null;
        const fim = cargo.dataTermino ? new Date(cargo.dataTermino) : null;
  
        if (inicio && fim && data >= inicio && data <= fim && cargo.modalidadeTrabalho === 'Remoto') {
          modeloTrabalho = 'R';
          bloquearModalidade = false;
          break;
        }
      }
  
      const evento = this.eventosDoMes.find(e => {
        const dataEventoInicio = new Date(e.dataInicio);
        const dataEventoFim = new Date(e.dataFim);
        
        dataEventoInicio.setHours(0, 0, 0, 0);
        dataEventoFim.setHours(0, 0, 0, 0);
        
        const dataReferencia = new Date(ano, mes, i);
        dataReferencia.setHours(0, 0, 0, 0);
        
        return dataReferencia >= dataEventoInicio && dataReferencia <= dataEventoFim;
      });
  

      const nomeEvento = evento?.nomeEvento?.trim() || '';
      const nomeEventoNormalizado = nomeEvento.toUpperCase();
      const observacao = nomeEvento || (eFinalDeSemana ? 'Final de semana' : '');
  
      let desabilitadoProva = true;

      if (evento) {
        const ehLicencaProva = nomeEventoNormalizado.startsWith('LICENÇA-PROVA');
        const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO
          .map(o => o.toUpperCase().trim())
          .includes(nomeEventoNormalizado);

        const diaFeriado = evento.tipo;

        const dataAtual = new Date();
        dataAtual.setHours(0, 0, 0, 0);
        const dataEventoInicio = new Date(evento.dataInicio);
        dataEventoInicio.setHours(0, 0, 0, 0);  
  
        if (ehLicencaProva) {
          desabilitadoProva = dataAtual < dataEventoInicio;
        } else if (ehAfastamentoTotal) {
          desabilitado = true;
        } else if ( diaFeriado == 4 ){
          desabilitado = true; 
        }else {
          if (!dataFimEstagio || (dataFimEstagio && data.getTime() !== dataFimEstagio.getTime())) {
            desabilitado = false;
          }
        }
      }

      // Verifica se deve destacar os campos de horário
        if (data < hoje && !observacao && !desabilitado) {
            const frequenciaDia = this.frequencias.find(f => {
                const dataFrequencia = new Date(f.data);
                return dataFrequencia.getDate() === i && dataFrequencia.getMonth() === mes && dataFrequencia.getFullYear() === ano;
            });
            if (!frequenciaDia || (!frequenciaDia.horarioEntrada && !frequenciaDia.horarioSaida && !frequenciaDia.tipoOcorrencia)) {
                destacarHorario = true;
            }
        }
  
      const diaConfig = {
        id: '',
        dia: i,
        diaDaSemana,
        eFinalDeSemana,
        desabilitado,
        horaEntrada: null,
        horaSaida: null,
        situacao: 'Não lançado',
        observacao,
        observacaoInicial: observacao,
        justificativa: '',
        modeloTrabalho,
        bloquearModalidade,
        dataCompleta: data,
        destacarHorario
      };
  
      this.diasDoMes.push(diaConfig);
      this.changeDetector.detectChanges();
    }
  }
  

  campoOcorrenciaDesabilitado(dia: any): boolean {
    if (!dia || !dia.observacao) return false;
    
    const valor = dia.observacao.trim();

    
    const ehLicencaProva = valor === this.OCORRENCIA_LICENCA_PROVA;
    if (ehLicencaProva) {
      console.log(`Dia ${dia.dia}: Campo ocorrência DESABILITADO (Licença-Prova)`);
      return true;
    }
    
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.some(ocorrencia =>
      valor.toLowerCase().includes(ocorrencia.toLowerCase())
    );

    if (ehAfastamentoTotal) {
      console.log(`Dia ${dia.dia}: Campo ocorrência DESABILITADO (Afastamento Total)`);
      return true;
    }
    
    console.log(`Dia ${dia.dia}: Campo ocorrência HABILITADO`);
    return false;
  }
  horarioDesabilitado(dia: any): boolean {
    if (!dia || !dia.observacao) return dia.desabilitado;
    
    const valor = dia.observacao.trim();
    
    // const ehLicencaProva = valor === this.OCORRENCIA_LICENCA_PROVA;
    // if (ehLicencaProva) {
    //   console.log(`Dia ${dia.dia}: Horários HABILITADOS (Licença-Prova)`);
    //   return false;
    // }
    const ehLicencaProva = valor === this.OCORRENCIA_LICENCA_PROVA;
    
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.some(ocorrencia =>
      valor.toLowerCase().includes(ocorrencia.toLowerCase())
    );

    if (ehLicencaProva) {
      const evento = this.eventosDoMes.find(e => {
      const dataEventoInicio = new Date(e.dataInicio);
      const dataEventoFim = new Date(e.dataFim);
      const dataReferencia = new Date();
      dataEventoInicio.setHours(0, 0, 0, 0);
      dataEventoFim.setHours(0, 0, 0, 0);
      dataReferencia.setHours(0, 0, 0, 0);
      return dataReferencia >= dataEventoInicio && dataReferencia <= dataEventoFim;
    });
  }


    if (ehAfastamentoTotal) {
      console.log(`Dia ${dia.dia}: Horários DESABILITADOS (Afastamento Total)`);
      return true;
    }
    
    return dia.desabilitado;
  }
  
  botaoExcluirDesabilitado(dia: any): boolean {
    // Botão só funciona se o registro já foi salvo (tem ID)
    if (!dia.id) {
      return true;
    }
    
    if (!dia || !dia.observacao) return false;
    
    const valor = dia.observacao.trim();
    
    const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.includes(valor);
    if (ehAfastamentoTotal) {
      console.log(`Dia ${dia.dia}: Botão excluir DESABILITADO (Afastamento Total)`);
      return true;
    }
    
    
    return false;
  }

botaoIncluirDesabilitado(dia: any): boolean {
  if (!dia || !dia.observacao) return false;

  const valor = dia.observacao.trim();

  const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.some(ocorrencia =>
    valor.toLowerCase().startsWith(ocorrencia.toLowerCase())
  );


  const ehFinalDeSemana = this.OCORRENCIA_FINAL_DE_SEMANA.some(ocorrencia =>
    valor.toLowerCase().startsWith(ocorrencia.toLowerCase())
  )
  console.log('Valor botaoIncluirDesabilitado ehFinalDeSemana', ehFinalDeSemana);

  if (ehAfastamentoTotal) {
    console.log(`Dia ${dia.dia}: Botão incluir DESABILITADO (Afastamento Total)`);
    return true;
  }

  if (ehFinalDeSemana) {
    console.log(`Dia ${dia.dia}: Botão incluir DESABILITADO (Final de Semana)`);
    return true;
  }

  return false;
}

// garantindo que outros tipos de ocorrência em dias comuns possam ser gravadas
  verificarMudancaEOcorrencia(dia: any) {
    if (dia.observacao !== dia.observacaoInicial) {
      dia.observacaoInicial = dia.observacao;
      const diaFeriado = dia.tipo;

  
      const valor = dia.observacao?.trim();
      const ehLicencaProva = valor === this.OCORRENCIA_LICENCA_PROVA;
      const ehAfastamentoTotal = this.OCORRENCIAS_TRAVAR_TUDO.includes(valor);
  
      if (ehAfastamentoTotal) {
        dia.desabilitado = true;
      } else if (ehLicencaProva) {
        dia.desabilitado = false;
      } else if (diaFeriado == 4) {
        dia.desabilitado = true;
      } else {
        // Qualquer outro tipo de ocorrência: permanece habilitado
        dia.desabilitado = false;
      }
  
      this.changeDetector.detectChanges();
    }
  }
  
  

  // Resto dos métodos permanecem iguais...
  salvar(dia: any) {
    if (!this.validarDiaParaSalvar(dia)) return;

    const mesFormatado = (this.dataAtual.getMonth() + 1).toString().padStart(2, '0');
    const diaFormatado = dia.dia.toString().padStart(2, '0');
    const dataFormatada = `${this.anoAtual}-${mesFormatado}-${diaFormatado}`;

    const frequencia = {
      data: dataFormatada,
      horarioEntrada: dia.horaEntrada,
      horarioSaida: dia.horaSaida,
      tipoOcorrencia: dia.observacao,
      justificativa: dia.justificativa,
      modeloTrabalho: dia.modeloTrabalho
    };

    console.log('Salvando frequência:', frequencia);

    const operacao = dia.id === ''
      ? this.registroService.incluirFrequencia(frequencia)
      : this.registroService.alterarFrequencia(dia.id, frequencia);

    operacao.subscribe({
      next: (response) => {
        console.log('Frequência salva com sucesso:', response);
        const mensagem = dia.id === '' ? 'ATENÇÃO: Informação salva com sucesso' : 'ATENÇÃO: Informação alterada com sucesso';
        this.exibirMensagem(mensagem, 'sucesso');
        this.recarregarDados();
        this.enviarRegistrosDoMes();
      },
      error: erro => {
        console.error('Erro ao salvar frequência:', erro);
        this.exibirMensagem('ATENÇÃO: Erro ao salvar a frequência', 'erro');
      }
    });
  }

  private validarDiaParaSalvar(dia: any): boolean {
    const agora = new Date();
    agora.setSeconds(0, 0);

    if (!dia.horaEntrada) {
      this.exibirMensagem('ATENÇÃO: Valor informado no horário de entrada inválido.', 'erro');
      return false;
    }

    if (!dia.horaSaida) {
      this.exibirMensagem('ATENÇÃO: Valor informado no horário de saída inválido.', 'erro');
      return false;
    }

    if (!dia.modeloTrabalho) {
      this.exibirMensagem('ATENÇÃO: É necessário selecionar a Modalidade (Presencial ou Remoto).', 'erro');
      return false;
    }
    
    // if (!dia.observacao || dia.observacao.trim().length < 3) {
    //   this.exibirMensagem('ATENÇÃO: O campo "Tipo de Ocorrência" deve conter no mínimo 3 caracteres.', 'erro');
    //   return false;
    // }

    const observacao = dia.observacao?.trim();

if (observacao && observacao.length < 3) {
  this.exibirMensagem('ATENÇÃO: O campo "Tipo de Ocorrência" deve conter no mínimo 3 caracteres ou estar vazio.', 'erro');
  return false;
}


    const horaEntrada = new Date(dia.horaEntrada);
    const horaSaida = new Date(dia.horaSaida);

    if (horaEntrada > agora) {
      this.exibirMensagem('ATENÇÃO: Não é possível realizar apontamentos futuros de horas para o campo horário de entrada.', 'erro');
      return false;
    }

    if (horaSaida > agora) {
      this.exibirMensagem('ATENÇÃO: Não é possível realizar apontamentos futuros de horas para o campo horário de saída.', 'erro');
      return false;
    }

    if (dia.desabilitado) {
      return false;
    }

    return true;
  }

  // Métodos auxiliares
  private getNomeDoMes(index: number): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return meses[index];
  }

  private processarEventos(eventos: any[]) {
    console.log('Processando eventos:', eventos);
    if (!eventos || eventos.length === 0) return;

    eventos.forEach(evento => {
      if (!evento || !evento.dataInicio) return;
      
      const dataInicioEvento = new Date(evento.dataInicio);
      const diaEvento = dataInicioEvento.getDate();
      const mesEvento = dataInicioEvento.getMonth();
      const anoEvento = dataInicioEvento.getFullYear();

      if (this.dataAtual.getMonth() === mesEvento && this.dataAtual.getFullYear() === anoEvento) {
        const dia = this.diasDoMes.find(d => d.dia === diaEvento);
        if (dia) {
          const nomeEvento = evento.nomeEvento;
          const ehLicencaProva = nomeEvento === this.OCORRENCIA_LICENCA_PROVA;
          
          dia.observacao = nomeEvento;
          
          // if (ehLicencaProva) {
          //   dia.desabilitado = false; // Habilitar para Licença-Prova
          // } else {
          //   dia.desabilitado = evento.nomeEvento !== 'Data Fim do Estágio';
          // }
          
          console.log(`Evento processado - Dia ${diaEvento}: ${nomeEvento}, Desabilitado: ${dia.desabilitado}`);
        }
      }
    });
  }

private obterEProcessarEventos(): Observable<any[]> {
  const dataInicio = `${this.dataAtual.getFullYear()}-${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}-01`;
  const dataFim = `${this.dataAtual.getFullYear()}-${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}-${new Date(this.dataAtual.getFullYear(), this.dataAtual.getMonth() + 1, 0).getDate()}`;

  return this.eventosService.getEventosCalendario(dataInicio, dataFim).pipe(
    tap(eventos => {
      this.eventosDoMes = eventos || [];
      this.processarEventos(eventos);
    }),
    catchError(error => {
      console.error('Erro ao obter eventos:', error);
      this.eventosDoMes = [];
      this.apresentarErroValidação(error);
      return of([]);
    })
  );
}

  recarregarDados() {
    this.dadosCarregados = false;
    const anomes = `${this.anoAtual}${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}`;

    console.log('Recarregando dados para o período:', anomes);

    this.registroService.listarFrequencia(anomes).subscribe(
      frequencias => {
        console.log('Frequências carregadas:', frequencias);
        this.frequencias = frequencias || [];
        this.atualizarDiasDoMesComFrequencias(this.frequencias);
        this.dadosCarregados = true;
        this.changeDetector.detectChanges();
      },
      error => {
        console.error('Erro ao obter frequências:', error);
        this.frequencias = [];
        this.dadosCarregados = true;
      }
    );
  }

  private atualizarDiasDoMesComFrequencias(frequencias: any[]) {
    if (!frequencias || frequencias.length === 0) {
        // Se não há frequências, verificar todos os dias para destacar os campos
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        this.diasDoMes.forEach(dia => {
            if (dia.dataCompleta < hoje && !dia.observacao && !dia.desabilitado && !dia.horaEntrada && !dia.horaSaida) {
                dia.destacarHorario = true;
            } else {
                dia.destacarHorario = false;
            }
        });
        return;
    }

    frequencias.forEach(frequencia => {
      if (!frequencia || !frequencia.data) return;

      const dataFrequencia = new Date(frequencia.data);
      dataFrequencia.setDate(dataFrequencia.getDate() + 1);
      const diaFrequencia = dataFrequencia.getDate();
      const mesFrequencia = dataFrequencia.getMonth();
      const anoFrequencia = dataFrequencia.getFullYear();

      if (this.dataAtual.getMonth() === mesFrequencia && this.dataAtual.getFullYear() === anoFrequencia) {
        const dia = this.diasDoMes.find(d => d.dia === diaFrequencia);
        if (dia) {
          dia.id = frequencia.id;
          dia.horaEntrada = frequencia.horarioEntrada;
          dia.horaSaida = frequencia.horarioSaida;
          dia.situacao = frequencia.situacao;
          dia.observacao = frequencia.tipoOcorrencia;
          dia.observacaoInicial = dia.observacao;
          dia.justificativa = frequencia.justificativa;
          dia.modeloTrabalho = frequencia.modeloTrabalho;
          
          const hoje = new Date();
                hoje.setHours(0, 0, 0, 0);
                if (dia.dataCompleta < hoje && !dia.observacao && !dia.horaEntrada && !dia.horaSaida && !dia.desabilitado) {
                    dia.destacarHorario = true;
                } else {
                    dia.destacarHorario = false;
                }
                
          console.log(`Frequência aplicada ao dia ${diaFrequencia}:`, {
            tipoOcorrencia: frequencia.tipoOcorrencia,
            horarioEntrada: frequencia.horarioEntrada,
            horarioSaida: frequencia.horarioSaida
          });
        }
      }
    });
  }

  enviarRegistrosDoMes() {
    const frequenciasFormatadas = this.diasDoMes.map(dia => ({
      data: this.formatarData(dia.dia),
      habilitado: !dia.desabilitado,
      situacaoFrequencia: dia.desabilitado ? null : dia.situacao,
      modeloTrabalho: dia.modeloTrabalho,
      tipoOcorrencia: dia.observacao,
      justificativa: dia.justificativa
    }));

    this.registroService.enviarFrequencias(frequenciasFormatadas).subscribe({
      next: () => console.log('Frequências enviadas com sucesso!'),
      error: erro => console.error('Erro ao enviar frequências:', erro)
    });
  }

  private formatarData(dia: number): string {
    const mesFormatado = (this.dataAtual.getMonth() + 1).toString().padStart(2, '0');
    const diaFormatado = dia.toString().padStart(2, '0');
    return `${this.anoAtual}-${mesFormatado}-${diaFormatado}`;
  }

  // Métodos de UI
  async exibirMensagem(mensagem: string, tipo: 'sucesso' | 'erro') {
    const alert = await this.alertController.create({
      header: tipo === 'sucesso' ? 'Sucesso!' : 'Atenção!',
      message: mensagem,
      cssClass: 'custom-alert',
      buttons: ['OK']
    });
    await alert.present();
  }

  async apresentarErroValidação(respostarErro: any) {
    let mensagem = 'Ocorreu um erro';
    if (respostarErro.status === 422 && respostarErro.error && respostarErro.error.erros) {
      mensagem = respostarErro.error.erros[0].mensagem || 'Erro de validação';
    }
    const alert = await this.alertController.create({
      header: 'Erro!',
      message: mensagem,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Outros métodos importantes
  carregarFrequencias() {
    const anomes = `${this.anoAtual}${(this.dataAtual.getMonth() + 1).toString().padStart(2, '0')}`;
    this.registroService.listarFrequencia(anomes).subscribe(
      frequencias => {
        this.frequencias = frequencias || [];
        this.atualizarDiasDoMesComFrequencias(this.frequencias);
      },
      error => console.error('Erro ao obter frequências:', error)
    );
  }

  cancelar() {
    this.diasDoMes.forEach(dia => {
      if (!dia.eFinalDeSemana && !dia.desabilitado && dia.id === '') {
        dia.observacao = '';
        dia.modeloTrabalho = '';
        dia.justificativa = '';
        dia.horaEntrada = null;
        dia.horaSaida = null;
      }
    });
    this.exibirMensagem('ATENÇÃO: Apontamento de horas apagados com sucesso', 'sucesso');
  }

  removerPonto(idFrequencia: string) {
    console.log('Removendo ponto com ID:', idFrequencia);
    
    this.registroService.removerPonto(idFrequencia).subscribe(
      () => {
        this.exibirMensagem('ATENÇÃO: Registro apagado com sucesso!', 'sucesso');
        const diaIndex = this.diasDoMes.findIndex(d => d.id === idFrequencia);
        if (diaIndex !== -1) {
          this.resetarDia(diaIndex);
        }
      },
      error => {
        console.error('Erro ao remover ponto:', error);
        this.exibirMensagem('ATENÇÃO: Erro ao apagar o registro!', 'erro');
      }
    );
  }
	
  private resetarDia(diaIndex: number) {
    const dia = this.diasDoMes[diaIndex];
    dia.horaEntrada = null;
    dia.horaSaida = null;
    dia.situacao = 'Não lançado';
    dia.observacao = '';
    dia.id = '';
    
    const diaData = new Date(this.dataAtual.getFullYear(), this.dataAtual.getMonth(), dia.dia);
    let modeloTrabalho = '';
    let bloquearModalidade = false;

    for (const cargo of this.cargos) {
      const inicio = cargo.dataInicio ? new Date(cargo.dataInicio) : null;
      const fim = cargo.dataTermino ? new Date(cargo.dataTermino) : null;

      if (inicio && fim && diaData >= inicio && diaData <= fim && cargo.modalidadeTrabalho === 'Remoto') {
        modeloTrabalho = 'R';
        bloquearModalidade = true;
        break;
      }
    }

    dia.modeloTrabalho = modeloTrabalho;
    dia.bloquearModalidade = bloquearModalidade;
    dia.justificativa = '';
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
      return false;
    }


    if (dia.horaSaida && new Date(`1970-01-01T${dia.horaSaida}`) > agora) {
      this.exibirMensagem("ATENÇÃO: Não é possível realizar apontamentos futuros de horas para Horário saída.", 'erro');
      dia.horaSaida = null;
      return false;
    }

    if (dia.horaEntrada && dia.horaSaida && new Date(`1970-01-01T${dia.horaSaida}`) <= new Date(`1970-01-01T${dia.horaEntrada}`)) {
      this.exibirMensagem("ATENÇÃO: Horário de saída deve ser posterior à entrada.", 'erro');
      dia.horaSaida = null;
      return false;
    }

    return true;
  }

  verificarCamposAntesDeSair(): boolean {
    const camposVazios = this.diasDoMes.some(dia =>
      (dia.situacao !== 'Não lançado') && (!dia.horaEntrada || !dia.horaSaida)
    );

    if (camposVazios) {
      this.exibirMensagem('ATENÇÃO: Existem campos que não foram alterados com sucesso. Por favor, verifique.', 'erro');
      this.recarregarDados();
      return false;
    }

    return true;
  }

  verificarCamposESalvar(dia: any) {
    if (dia.horaEntrada && dia.horaSaida && dia.modeloTrabalho && !dia.desabilitado) {
      this.salvar(dia);
    }
  }

    verificarCamposESalvarIncluir(dia: any) {
    const erros = this.validarDiaParaSalvarIncluir(dia);
    
    if (erros.length > 0) {
      const mensagem = erros.map(erro => `• ${erro}`).join('\n');
      this.exibirMensagem(`Corrija os seguintes erros: ${mensagem}`, 'erro');
      return;
    }
    
    this.salvar(dia);
  }

  

    private validarDiaParaSalvarIncluir(dia: any): string[] {
    const erros: string[] = [];
    const agora = new Date();
    agora.setSeconds(0, 0);

    if (dia.desabilitado) {
      erros.push('Não é possível salvar um registro para um dia desabilitado.');
    }

    if (!dia.horaEntrada) {
      erros.push('O campo "Horário de Entrada" é obrigatório.');
    }

    if (!dia.horaSaida) {
      erros.push('O campo "Horário de Saída" é obrigatório.');
    }

    if (!dia.modeloTrabalho) {
      erros.push('É necessário selecionar a Modalidade (Presencial ou Remoto).');
    }

    const observacao = dia.observacao?.trim();
    if (observacao && observacao.length < 3) {
      erros.push('O campo "Tipo de Ocorrência" deve conter no mínimo 3 caracteres ou estar vazio.');
    }

    if (dia.horaEntrada) {
      const horaEntrada = new Date(dia.horaEntrada);
      if (horaEntrada > agora) {
        erros.push('Não é possível realizar apontamentos futuros de horas para o campo horário de entrada.');
      }
    }

    if (dia.horaSaida) {
      const horaSaida = new Date(dia.horaSaida);
      if (horaSaida > agora) {
        erros.push('Não é possível realizar apontamentos futuros de horas para o campo horário de saída.');
      }
    }

    if (dia.horaEntrada && dia.horaSaida) {
      const horaEntrada = new Date(`1970-01-01T${dia.horaEntrada}`);
      const horaSaida = new Date(`1970-01-01T${dia.horaSaida}`);
      if (horaSaida <= horaEntrada) {
        erros.push('Horário de saída deve ser posterior ao horário de entrada.');
      }
    }

    return erros;
  }

  goBack() {
    if (this.verificarCamposAntesDeSair()) {
      this.navCtrl.navigateBack('/home');
    }
  }

  mostrarMensagemCampoDesabilitado(dia: any) {
    const mesAtual = (this.dataAtual.getMonth() + 1).toString();
    const data = `${this.anoAtual}-${mesAtual}-${dia.dia}`;
    const dataClicada = new Date(data);
    
    const valor = dia.observacao?.trim().toUpperCase;
    if (valor === this.OCORRENCIA_LICENCA_PROVA.toUpperCase()) return;
//    if (valor === this.OCORRENCIA_LICENCA_PROVA) return;

    

    if (dataClicada > new Date()) {
      this.exibirMensagem('ATENÇÃO: Não será possível realizar apontamentos futuros de horas.', 'erro');
      return;
    }
    if (dia.eFinalDeSemana) {
      this.exibirMensagem('ATENÇÃO: Não será possível realizar apontamentos de horas para finais de semana.', 'erro');
      return;
    }
    this.exibirMensagem('ATENÇÃO: Não será possível realizar apontamentos de horas para dias com afastamento.', 'erro');
  }
}