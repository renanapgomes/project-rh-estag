import { Component, OnInit } from '@angular/core';
import { DadosService } from 'src/app/services/dados.service';
import { NavController } from '@ionic/angular';
import { Estagiario } from 'src/app/shared/models/estagiario';

@Component({
  selector: 'app-dados-pessoais',
  templateUrl: './dados-pessoais.page.html',
  styleUrls: ['./dados-pessoais.page.scss'],
})
export class DadosPessoaisPage implements OnInit {

  dados: Estagiario = new Estagiario;

  constructor(private dadosService: DadosService, private navCtrl: NavController) { }

  ngOnInit() {
    
    this.dadosService.getDadosPorId().subscribe(
      (dados: Estagiario) => {
        this.dados = dados;
      },
      error => {
        console.error('Erro ao obter dados:', error);
      }
    );
  }

  goBack() {
    this.navCtrl.navigateBack('/cadastro');
  }

}
