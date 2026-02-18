import { Component, OnInit, Input } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { RegistroPontoService } from '../../services/registro-ponto.service';
import { GerenciaRegistroPontoService } from '../../services/gerencia-registro-ponto.service';

@Component({
  selector: 'app-preencher-campos-modal', // O selector do seu componente
  templateUrl: './preencher-campos-modal.component.html',
  styleUrls: ['./preencher-campos-modal.component.scss'],
})
export class PreencherCamposModalComponent implements OnInit { // Note o nome da classe
  @Input() dia: any=''; 
  @Input() idServidor: number=-1; 
  @Input() ano: number=-1; 
  @Input() mes: number=-1; 
  
  constructor(private modalCtrl: ModalController,
    private toastController: ToastController,
        private registroService: RegistroPontoService, private gerenciaRegistroPontoService: GerenciaRegistroPontoService) { }

  ngOnInit() {
    
  }

  cancelar() {
    this.modalCtrl.dismiss(null, 'cancelar');
  }

  confirmar() {

    this.salvar(this.dia);
  }

  salvar(dia: any) {
    console.log('SALVANDO DIA:', dia);
    const agora = new Date();
    agora.setSeconds(0, 0);

    if (!dia.horaEntrada) {
      this.exibirMensagem('ATENÇÃO: Valor informado no horário de entrada inválido.', 'erro');
      return;
    }

    if (!dia.horaSaida) {
      this.exibirMensagem('ATENÇÃO: Valor informado no horário de saída inválido.', 'erro');
      return;
    }

    if (!dia.modeloTrabalho) {
      this.exibirMensagem('ATENÇÃO: É necessário selecionar a Modalidade (Presencial ou Remoto).', 'erro');
      return;
    }

    if (!dia.justificativa || dia.justificativa.length<3){
      this.exibirMensagem('Justificativa é obrigatório e maior que 3 caracteres', 'erro');
      return;
    }


    const horaEntrada = new Date(dia.horaEntrada);
    const horaSaida = new Date(dia.horaSaida);

    if (horaEntrada > agora) {
      this.exibirMensagem('ATENÇÃO: Não é possível realizar apontamentos futuros de horas para o campo horário de entrada.', 'erro');
      return;
    }

    if (horaSaida > agora) {
      this.exibirMensagem('ATENÇÃO: Não é possível realizar apontamentos futuros de horas  para o campo horário de saída.', 'erro');
      return;
    }


    const mesFormatado = (this.mes).toString().padStart(2, '0');
    const diaFormatado = dia.dia.toString().padStart(2, '0');
    const dataFormatada = `${this.ano}-${mesFormatado}-${diaFormatado}`;

    const frequencia = {
      data: dataFormatada,
      horarioEntrada: dia.horaEntrada,
      horarioSaida: dia.horaSaida,
      tipoOcorrencia: dia.observacao,
      justificativa: dia.justificativa,
      modeloTrabalho: dia.modeloTrabalho,
      idServidor: this.idServidor      
    };

    const operacao = dia.id === ''
      ? this.gerenciaRegistroPontoService.incluirFrequenciaGerencia( frequencia)
      : this.gerenciaRegistroPontoService.alterarFrequenciaGerencia( dia.id, frequencia);

    operacao.subscribe({
      next: () => {
        const mensagemSucesso = dia.id === '' ? 'ATENÇÃO: Informação salva com sucesso' : 'ATENÇÃO: Informação alterada com sucesso';
        this.exibirMensagem(mensagemSucesso, 'sucesso');
      },
      error: erro => {
        console.error('Erro ao salvar frequência:', erro);
        this.exibirMensagem('ATENÇÃO: Erro ao salvar a frequência', erro);
      }
    });

    this.modalCtrl.dismiss({
      dia: this.dia
    }, 'salvar');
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
}