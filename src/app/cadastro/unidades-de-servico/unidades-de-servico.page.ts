import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { UnidadesDeServicoService } from 'src/app/services/unidades-de-servico.service';
import { UnidadeDeServico } from 'src/app/shared/models/unidade-de-servico';

@Component({
  selector: 'app-unidades-de-servico',
  templateUrl: './unidades-de-servico.page.html',
  styleUrls: ['./unidades-de-servico.page.scss'],
})
export class UnidadesDeServicoPage implements OnInit {

  unidadesServico: UnidadeDeServico[] = []

  constructor(private unidadesService: UnidadesDeServicoService, private navCtrl: NavController) { }

  ngOnInit() {
    
    this.unidadesService.getUnidadesDeServicoPorServidorId().subscribe(
      (unidadesServico: UnidadeDeServico[]) => {
        console.log('Unidades recebidas ', JSON.stringify, unidadesServico, null, 2);
        this.unidadesServico = unidadesServico;
      },
      error => {
        console.error('Erro ao obter dados:', error);
      }
    );
  }

  goBack() {
    this.navCtrl.navigateBack('/cadastro');
  }

    trackByFn(index: number, item: UnidadeDeServico): any {
    return index; 
  }

}
