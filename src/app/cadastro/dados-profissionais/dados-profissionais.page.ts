import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { DadosService } from 'src/app/services/dados.service';
import { Estagiario } from 'src/app/shared/models/estagiario';

@Component({
  selector: 'app-dados-profissionais',
  templateUrl: './dados-profissionais.page.html',
  styleUrls: ['./dados-profissionais.page.scss'],
})
export class DadosProfissionaisPage implements OnInit {

  dados: Estagiario = new Estagiario;

  constructor(private dadosService: DadosService, private navCtrl: NavController) { }

  ngOnInit() {
   
    this.dadosService.getDadosPorId().subscribe(
      (dados: Estagiario) => {
        this.dados = dados; // Trata a resposta como um objeto único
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
