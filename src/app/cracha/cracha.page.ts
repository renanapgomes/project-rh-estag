import { Component, OnInit } from '@angular/core';
import { CrachaService } from '../services/cracha.service';
import { DatePipe } from '@angular/common';
import {ToastController} from "@ionic/angular";


@Component({
  selector: 'app-cracha',
  templateUrl: './cracha.page.html',
  styleUrls: ['./cracha.page.scss'],
})
export class CrachaPage implements OnInit {
  dados = {
    nome: '',
    cargo: '',
    rg: '',
    data: ''
  };

  fotoCrachaUrl: string = '';

  constructor(
    private crachaService: CrachaService,
    private datePipe: DatePipe,
    private toastController: ToastController,
  ) {}

  ngOnInit() {
    this.loadCrachaDados();
    this.loadCrachaFoto();
  }

  private loadCrachaDados() {
    this.crachaService.getCrachaDadosPorServidorId().subscribe(
      (cracha) => {
        this.dados = {
          nome: cracha.nome || '',
          cargo: cracha.cargo || '',
          rg: cracha.rg ? "RG: " + cracha.rg : 'RG: ',
          data: cracha.dataTermino ? "Data Término: " + this.datePipe.transform(cracha.dataTermino, 'dd/MM/yyyy') : ''
        };
      },
      (error) => {
        this.exibirMensagem('Crachá indisponível.', 'erro');
      }
    );
  }

  private loadCrachaFoto() {
    this.crachaService.getCrachaFotoPorServidorId().subscribe(
      (fotoCracha) => {
        if (fotoCracha) {
          this.fotoCrachaUrl = URL.createObjectURL(fotoCracha);
        }
      },
      (error) => {
        this.fotoCrachaUrl = 'assets/bg-vazio.png';
        this.exibirMensagem('Não existe foto. Por favor entrar em contato com o DRH para providenciar.', 'erro');
      }
    );
  }

//   private loadCrachaFoto() {
//   this.fotoCrachaUrl = 'assets/fotocracha.jpg';
// } mock da foto para teste 


  async exibirMensagem(mensagem: string, tipo: 'sucesso' | 'erro') {
  const toast = await this.toastController.create({
      message: mensagem,
      duration: 0, 
      position: 'bottom',
      color: tipo === 'erro' ? 'danger' : 'success',
      buttons: [
        {
          text: 'Fechar',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }
}
