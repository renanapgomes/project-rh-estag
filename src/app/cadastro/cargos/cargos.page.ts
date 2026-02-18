import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { CargosService } from 'src/app/services/cargos.service';
import { Cargo } from 'src/app/shared/models/cargo';
import { Estagiario } from 'src/app/shared/models/estagiario';

@Component({
  selector: 'app-cargos',
  templateUrl: './cargos.page.html',
  styleUrls: ['./cargos.page.scss'],
})
export class CargosPage implements OnInit {

  cargos: Cargo[] = [];

  constructor(private cargosService: CargosService, private navCtrl: NavController) { }

  ngOnInit() {

    this.cargosService.getCargosPorServidorId().subscribe(
      (cargos: Cargo[]) => {
        
        this.cargos = cargos;
        console.log(cargos)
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
