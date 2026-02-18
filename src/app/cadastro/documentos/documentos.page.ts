import { Component, OnInit } from '@angular/core';
import { DadosService } from 'src/app/services/dados.service';
import { NavController } from '@ionic/angular';
import { Estagiario } from 'src/app/shared/models/estagiario';


@Component({
  selector: 'app-documentos',
  templateUrl: './documentos.page.html',
  styleUrls: ['./documentos.page.scss'],
})
export class DocumentosPage implements OnInit {

  dados: Estagiario = new Estagiario;

  constructor(private dadosService: DadosService, private navCtrl: NavController) { }

  ngOnInit() {
   
    this.dadosService.getDadosPorId().subscribe(
      (dados: Estagiario) => {
        this.dados.cpf = this.formatarCPF(this.dados.cpf);
        this.dados.rg = this.formatarRG(this.dados.rg);
        this.dados = dados;
      },
      error => {
        console.error('Erro ao obter dados:', error);
      }
    );
  }

  formatarCPF(cpf: string | undefined): string {
    if (typeof cpf !== 'string') {
      return '';
    }
    return cpf.replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  
  formatarRG(rg: string | undefined): string {
    if (typeof rg !== 'string') {
      return '';
    }
    if (rg.length === 10) {
      return rg.slice(0, 8) + '-' + rg.slice(8);
    }
    return rg;
  }

  goBack() {
    this.navCtrl.navigateBack('/cadastro');
  }

}
