import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { ContaBancariaService } from 'src/app/services/conta-bancaria.service';
import { ContaBancaria } from 'src/app/shared/models/conta-bancaria';

@Component({
  selector: 'app-conta-bancaria',
  templateUrl: './conta-bancaria.page.html',
  styleUrls: ['./conta-bancaria.page.scss'],
})
export class ContaBancariaPage implements OnInit {

  contas: ContaBancaria[] = [];

  constructor(private contaService: ContaBancariaService,private navCtrl: NavController) { }

  ngOnInit() {
    
    this.contaService.getContaBancariaPorServidorId().subscribe(
      (contas: ContaBancaria[]) => {
        this.contas = contas;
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
