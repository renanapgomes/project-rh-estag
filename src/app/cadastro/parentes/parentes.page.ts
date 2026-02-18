import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { ParentesService } from 'src/app/services/parentes.service';
import { Parente } from 'src/app/shared/models/parente';

@Component({
  selector: 'app-parentes',
  templateUrl: './parentes.page.html',
  styleUrls: ['./parentes.page.scss'],
})
export class ParentesPage implements OnInit {

  parentes: Parente[] = []

  constructor(private parentesService: ParentesService,private navCtrl: NavController) { }

  ngOnInit() {
   
    this.parentesService.getParentesPorServidorId().subscribe(
      (dados: any[]) => {
        this.parentes = dados.map(dado => Object.assign(new Parente(), dado));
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
