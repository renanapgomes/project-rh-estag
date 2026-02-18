import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, NavController, ToastController } from '@ionic/angular';
import { MotivoAfastamentoService } from 'src/app/services/afastamento-motivo.service';
import { RequerimentoAfastamentoService } from 'src/app/services/requerimento-afastamento.service';
import { MotivoAfastamento } from 'src/app/shared/models/motivo-afastamento.model';
import { RequerimentoAfastamento } from 'src/app/shared/models/requerimento-afastamento.model';
import { UploadModalPage } from './upload-modal/upload-modal.page';
import { AfastamentoService } from '../../services/afastamento.service';
import { Afastamento } from '../../shared/models/afastamento.model';

@Component({
  selector: 'app-requerimento',
  templateUrl: './requerimento.page.html',
  styleUrls: ['./requerimento.page.scss'],
})
export class RequerimentoPage implements OnInit {

  requerimento = "ferias";
  motivos: MotivoAfastamento[] = [];
  saldoDias?: number;
  selectedMotivoId: number | null = null;
  selectedDireitoId: number | null = null;
  motivoSelection: { [motivoId: number]: boolean } = {};
  direitoSelection: { [direitoId: number]: boolean } = {};
  isItemChecked: boolean = false;
  quantidadeDias: number = 0;
  argumentacao = '';
  dataLicencaProva!: string;
  dataProva!: Date;
  diasSelecionados!: string[];
  diasSelecionadosAtuais!: string[];
  dataDeInicioSelecionada: boolean = false;
  dataInicio?: string;
  dataFim?: string;
  dataMinima: string = new Date().toISOString().split('T')[0];
  idDocumento!: number;

  afastamentos: Afastamento[] = []

  documentoUpload: {
    arquivo: File;
    nomeArquivo: string;
    tamanhoArquivo: number;
  } | null = null;

  constructor(
    private toastController: ToastController,
    private motivoService: MotivoAfastamentoService,
    private requerimentoService: RequerimentoAfastamentoService,
    private alertController: AlertController,
    private navCtrl: NavController,
    private afastamentoService: AfastamentoService,
    private modalCtrl: ModalController
  ) {
    this.dataLicencaProva = new Date().toISOString();
  }

  ngOnInit() {
    this.motivoService.carregarMotivoAfastamentos()
      .subscribe(motivos => {
        this.motivos = motivos;
      });

    const hoje = new Date();
    const mesNum = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const anomes = `${hoje.getFullYear()}${mesNum}`;

    this.afastamentoService.carregarAfastamentos(anomes)
      .then(obs => {
        obs.subscribe(lista => {
          this.afastamentos = lista;
        });
      });
      
  }

  onModeChange(event: any, requerimento: string) {
    this.requerimento = requerimento
    this.clearSelection()
    this.clearDates()
    this.argumentacao = ''
    this.documentoUpload = null;
  }

  getDateString(date: Date): string {
    if (date && date instanceof Date && !isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    } else {
      return '';
    }
  }

  clearDates() {
    this.diasSelecionados = [];
    this.diasSelecionadosAtuais = [];
    this.dataDeInicioSelecionada = false;
    this.dataInicio = '';
    this.dataFim = '';
    this.dataLicencaProva = '';
  }

  mudarMotivo() {
    if (this.isItemChecked) {
      this.clearSelection();
      this.clearDates();
      return;
    }
  }

  handleCheckboxClick(motivoId: number, direitoId: number) {
    if (this.isItemChecked) {
      this.clearSelection();
      return;
    }

    this.motivoSelection[motivoId] = !this.motivoSelection[motivoId];

    if (this.motivoSelection[motivoId]) {
      this.selectMotivo(motivoId, direitoId);
    } else {
      this.clearSelection();
    }
  }

  selectMotivo(motivoId: number, direitoId: number) {
    this.isItemChecked = true;
    this.motivoSelection[motivoId] = !this.motivoSelection[motivoId];
    this.selectedMotivoId = motivoId;
    this.direitoSelection[direitoId] = !this.direitoSelection[direitoId];
    this.selectedDireitoId = direitoId;
    const selectedMotivo = this.motivos.find(direito => direito.idDireito === direitoId);
    if (selectedMotivo) {
      this.saldoDias = selectedMotivo.quantidadeDiasDisponivel;
    }
  }

  clearSelection() {
    this.isItemChecked = false;
    this.selectedMotivoId = null;
    this.saldoDias = 0;
  }

  selecionaData() {
    if (!this.dataDeInicioSelecionada && this.requerimento === 'ferias') {
      this.selecaoInicial();
      this.dataDeInicioSelecionada = true;
      const tempDataInicio = new Date(this.diasSelecionados[0]);
      this.dataInicio = this.getDateString(tempDataInicio)
      const tempDataFim = new Date(this.diasSelecionados[this.diasSelecionados.length - 1]);
      this.dataFim = this.getDateString(tempDataFim)
      this.quantidadeDias = this.diasSelecionados.length
    } else if (this.requerimento !== 'licencaProva') {
      this.diasSelecionados.sort();
      const tempDataInicio = new Date(this.diasSelecionados[0]);
      this.dataInicio = this.getDateString(tempDataInicio)
      const tempDataFim = new Date(this.diasSelecionados[this.diasSelecionados.length - 1]);
      this.dataFim = this.getDateString(tempDataFim)
      this.quantidadeDias = this.diasSelecionados.length
    } else {
      let dataProvaDate = new Date(this.dataProva);
      if (!isNaN(dataProvaDate.getTime())) {
        this.dataInicio = this.getDateString(dataProvaDate);
        this.quantidadeDias = this.diasSelecionados.length;
      } else {
        this.exibirMensagem('Data inválida', 'erro');

      }
    }
  }

  async exibirMensagem(mensagem: string, tipo: 'sucesso' | 'erro') {
    const cor = tipo === 'sucesso' ? 'success' : 'danger';
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 4000,
      position: 'bottom',
      color: cor
    });
    toast.present();
  }

  selecaoInicial() {
    if (!this.diasSelecionados.length || this.saldoDias! <= 0) return;
    this.diasSelecionados.sort();
    const dataInicial = new Date(this.diasSelecionados[0]);
    const novoValor = [this.getDateString(dataInicial)];
    for (let i = 1; i < this.saldoDias!; i++) {
      const proximaData = new Date(dataInicial);
      proximaData.setDate(dataInicial.getDate() + i);
      novoValor.push(this.getDateString(proximaData));
    }
    this.diasSelecionados = novoValor;
    this.diasSelecionadosAtuais = [...novoValor]
  }

  enviarRequerimento() {
    if (this.requerimento === 'ferias' || this.requerimento === 'folgaEleitoral') {
      const dataInicioISO = new Date(this.dataInicio!);
      const dataFimISO = new Date(this.dataFim!);

     function parseDateLocal(dateString: string): Date {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
      }

      const dataInicioISOParse = parseDateLocal(this.dataInicio!);
      const dataFimISOParse = parseDateLocal(this.dataFim!);

      if (!isNaN(dataInicioISO.getTime()) && !isNaN(dataFimISO.getTime())) {

        if (this.existeAfastamentoNoPeriodo(dataInicioISOParse, dataFimISOParse)) {
        this.exibirMensagem('Já existe um afastamento cadastrado nesse período.', 'erro');
        return;
      }

        const diferencaEmMilissegundos = dataFimISO.getTime() - dataInicioISO.getTime();
        const diferencaEmDias = diferencaEmMilissegundos / (1000 * 60 * 60 * 24);
        this.quantidadeDias = Math.round(diferencaEmDias);
      } else {
        this.exibirMensagem('Uma ou ambas as datas são inválidas', 'erro');
        this.quantidadeDias = 0;
        return;
      }

      if (this.requerimento === 'ferias') {
        const dataInicioFerias = new Date(this.dataInicio!);
        const requerimento = new RequerimentoAfastamento(
          this.selectedMotivoId!,
          dataInicioFerias,
          this.quantidadeDias + 1,
          this.selectedDireitoId!,
          this.argumentacao,
          null
        );

        this.requerimentoService.inserirRequerimento(requerimento).subscribe(
          () => this.apresentarSucesso('Requerimento enviado com sucesso!'),
          error => this.apresentarErroValidação(error)
        );

      } else if (this.requerimento === 'folgaEleitoral') {
        const dataInicioFolga = new Date(this.dataInicio!);

        if (this.documentoUpload?.arquivo) {
          this.requerimentoService.uploadDocumento(this.documentoUpload.arquivo).subscribe(
            (response: any) => {
              this.idDocumento = response.id;
              const requerimento = new RequerimentoAfastamento(
                85,
                dataInicioFolga,
                this.quantidadeDias + 1,
                null,
                this.argumentacao,
                this.idDocumento
              );

              this.requerimentoService.inserirRequerimento(requerimento).subscribe(
                () => this.apresentarSucesso('Requerimento enviado com sucesso!'),
                error => this.apresentarErroValidação(error)
              );
            },
            error => {
              this.exibirMensagem('Erro no upload: ' + error, 'erro');
            }
          );
        } else {
          const requerimento = new RequerimentoAfastamento(
            85,
            dataInicioFolga,
            this.quantidadeDias + 1,
            null,
            this.argumentacao,
            null
          );

          this.requerimentoService.inserirRequerimento(requerimento).subscribe(
            () => this.apresentarSucesso('Requerimento enviado com sucesso!'),
            error => this.apresentarErroValidação(error)
          );
        }
      }
    } else if (this.requerimento === 'licencaProva') {

      function parseDateLocal(dateString: string): Date {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
      }

      const dataInicioISO = parseDateLocal(this.dataInicio!);

      if (this.existeAfastamentoNoPeriodo(dataInicioISO, dataInicioISO)) {
        this.exibirMensagem('Já existe um afastamento cadastrado nesse período.', 'erro');
        return;
      }
      
      if (this.documentoUpload?.arquivo) {
        this.requerimentoService.uploadDocumento(this.documentoUpload.arquivo).subscribe(
          (response: any) => {
            this.idDocumento = response.id;
            this.enviarLicencaProva(this.idDocumento);
          },
          error => {
            this.exibirMensagem('Erro no upload: ' + error, 'erro');
          }
        );
      } else {
        this.enviarLicencaProva(null);
      }
    }
  }
  



    private existeAfastamentoNoPeriodo(dataInicio: Date, dataFim: Date): boolean {
      if (!this.afastamentos || this.afastamentos.length === 0) {
        console.warn("Nenhum afastamento carregado ainda.");
        return false;
      }

      const inicioReq = new Date(dataInicio);
      const fimReq = new Date(dataFim);
      inicioReq.setHours(0, 0, 0, 0);
      fimReq.setHours(0, 0, 0, 0);

      console.log("Afastamentos carregados:", this.afastamentos);

      return this.afastamentos.some(a => {
        if (!a.dataInicio || !a.dataTermino) {
          console.warn("Afastamento ignorado por falta de data:", a);
          return false;
        }

        const inicioExistente = new Date(a.dataInicio);
        const fimExistente = new Date(a.dataTermino);

        inicioExistente.setHours(0, 0, 0, 0);
        fimExistente.setHours(0, 0, 0, 0);

        console.log("Comparando:", inicioReq, "-", fimReq, "com", inicioExistente, "-", fimExistente);

        return (
          (inicioReq >= inicioExistente && inicioReq <= fimExistente) ||
          (fimReq >= inicioExistente && fimReq <= fimExistente) ||
          (inicioReq <= inicioExistente && fimReq >= fimExistente)
        );
      });
    }


  enviarLicencaProva(idDocumento: number | null) {
    const dataInicioLicenca = new Date(this.dataInicio!);

    const requerimento = new RequerimentoAfastamento(
      108,
      dataInicioLicenca,
      1,
      null,
      this.argumentacao,
      idDocumento
    );

    this.requerimentoService.inserirRequerimento(requerimento).subscribe(
      () => this.apresentarSucesso('Requerimento enviado com sucesso!'),
      error => this.apresentarErroValidação(error)
    );
  }


  async apresentarSucesso(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Sucesso!',
      message: mensagem,
      buttons: [{
        text: 'OK',
        handler: () => {
          this.navCtrl.navigateBack('/afastamentos');
        }
      }]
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

  async adicionarAnexo() {
    const modal = await this.modalCtrl.create({
      component: UploadModalPage
    });

    modal.onDidDismiss().then((dataReturned) => {
      if (dataReturned.data) {
        this.documentoUpload = dataReturned.data;

      }
    });

    return await modal.present();
  }

  removerAnexo() {
    this.documentoUpload = null;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const size = Math.ceil(bytes / Math.pow(k, i));
    return `${size} ${sizes[i]}`;
  }
}