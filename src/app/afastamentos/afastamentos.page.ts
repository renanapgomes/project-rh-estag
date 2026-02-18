import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {AlertController, NavController, ToastController} from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { AfastamentoService } from '../services/afastamento.service';
import { Afastamento } from '../shared/models/afastamento.model';

@Component({
  selector: 'app-afastamentos',
  templateUrl: './afastamentos.page.html',
  styleUrls: ['./afastamentos.page.scss'],
})
export class AfastamentosPage implements OnInit {

  afastamentos: Afastamento[] = []
  afastamentosFiltrados: Afastamento[] = [];
  filtro: string = '';
  debounceTimer: any;
  dataAtual: Date = new Date();
  mesAtual: string;
  anoAtual: number;

  constructor(
    private alertController: AlertController,
    private navCtrl: NavController,
    private afastamentoService: AfastamentoService,
    private cdr: ChangeDetectorRef,
    private toastController: ToastController,
  ) {
    const hoje = new Date();
    this.mesAtual = this.getNomeDoMes(hoje.getMonth());
    this.anoAtual = hoje.getFullYear();
    this.atualizaData();
    this.afastamentosFiltrados = [...this.afastamentos];
  }

  ngOnInit() {
    this.carregarEAfiltrarAfastamentos();
  }

  async carregarEAfiltrarAfastamentos() {
    try {
      const mesNum = this.mesParaNumero(this.mesAtual);
      const anomes = `${this.anoAtual}${mesNum.toString().padStart(2, '0')}`;

      const afastamentosPromise: Promise<Observable<Afastamento[]>> = this.afastamentoService.carregarAfastamentos(anomes);

      const afastamentosObservable: Observable<Afastamento[]> = await afastamentosPromise;

      const subscription: Subscription = afastamentosObservable.subscribe({
        next: (afastamentos: Afastamento[]) => {
          this.afastamentos = afastamentos;
          this.atualizarAfastamentosFiltrados();
          subscription.unsubscribe();
        },
        error: (error: any) => {
          this.exibirMensagem('Erro ao carregar e filtrar afastamentos.', 'erro');
        }
      });
    } catch (error) {
      this.exibirMensagem('Erro ao carregar e filtrar afastamentos.', 'erro');
    }
  }

  atualizarAfastamentosFiltrados() {
    const mesIndex = this.dataAtual.getMonth();
    const ano = this.dataAtual.getFullYear();
    this.afastamentosFiltrados = this.afastamentos.filter(afastamento => {
      const dataInicio = new Date(afastamento.dataInicio!);
      return dataInicio.getMonth() === mesIndex && dataInicio.getFullYear() === ano;
    });

    this.cdr.detectChanges();
  }

  mesParaNumero(mesLiteral: string): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const mesNum = meses.indexOf(mesLiteral) + 1;
    return mesNum.toString();
  }

  getNomeDoMes(index: number): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return meses[index];
  }

  adicionarRequerimento() {
    this.navCtrl.navigateBack('/afastamentos/requerimento');
  }

  atualizaData() {
    this.mesAtual = this.getNomeDoMes(this.dataAtual.getMonth());
    this.anoAtual = this.dataAtual.getFullYear();
  }

  calendarForward() {
    this.dataAtual.setMonth(this.dataAtual.getMonth() + 1);
    this.atualizaData();
    this.carregarEAfiltrarAfastamentos();
  }

  calendarBack() {
    this.dataAtual.setMonth(this.dataAtual.getMonth() - 1);
    this.atualizaData();
    this.carregarEAfiltrarAfastamentos();
  }

  aplicarFiltro() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      const mesIndex = this.dataAtual.getMonth();
      const ano = this.dataAtual.getFullYear();
      const afastamentosNoMesAtual = this.afastamentos.filter(afastamento => {
        const dataInicio = new Date(afastamento.dataInicio!);
        return dataInicio.getMonth() === mesIndex && dataInicio.getFullYear() === ano;
      });

      const formatarData = (data: Date) => {
        const dia = data.getDate().toString().padStart(2, '0');
        const mes = (data.getMonth() + 1).toString().padStart(2, '0');
        const ano = data.getFullYear();
        return `${dia}/${mes}/${ano}`;
      };

      this.afastamentosFiltrados = afastamentosNoMesAtual.filter(afastamento =>
        (afastamento.tipoAfastamento ? afastamento.tipoAfastamento.toLowerCase().includes(this.filtro.toLowerCase()) : false) ||
        (afastamento.situacao ? afastamento.situacao.toLowerCase().includes(this.filtro.toLowerCase()) : false) ||
        (afastamento.dataInicio ? formatarData(new Date(afastamento.dataInicio)).includes(this.filtro) : false) ||
        (afastamento.dataTermino ? formatarData(new Date(afastamento.dataTermino)).includes(this.filtro) : false) ||
        (afastamento.argumentacao ? afastamento.argumentacao.toLowerCase().includes(this.filtro.toLowerCase()) : false) ||
        (afastamento.indenizacao ? 'Sim' : 'Não').includes(this.filtro)
      );

      this.cdr.detectChanges();

      if (this.afastamentosFiltrados.length === 0) {
        this.exibirMensagem('Não há afastamento cadastrado para este período.', 'erro');
      }
    }, 500);
  }

  async apresentarAlerta(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Aviso',
      message: mensagem,
      buttons: ['OK']
    });

    await alert.present();
  }

  async excluirAfastamento(afastamento: Afastamento): Promise<void> {
    try {
      await this.afastamentoService.excluirAfastamentosAzure(afastamento.id);

      this.apresentarSucesso('Afastamento excluído com sucesso!');
    } catch (error) {
      this.apresentarErroValidação(error);
    }
  }

  async apresentarSucesso(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Sucesso!',
      message: mensagem,
      buttons: [{
        text: 'OK',
        handler: () => {
          this.carregarEAfiltrarAfastamentos();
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

  async apresentarConfirmacao(afastamento: Afastamento) {
    const alert = await this.alertController.create({
      header: 'Confirmar Exclusão',
      message: 'Você tem certeza que deseja excluir este afastamento?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            this.exibirMensagem('Exclusão cancelada.', 'erro')
          }
        }, {
          text: 'Confirmar',
          handler: () => {
            this.excluirAfastamento(afastamento);
            this.exibirMensagem('Exclusão realizada com sucesso.', 'sucesso')
          }
        }
      ]
    });

    await alert.present();
  }

  goBack() {
    this.navCtrl.navigateBack('/home');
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
}
