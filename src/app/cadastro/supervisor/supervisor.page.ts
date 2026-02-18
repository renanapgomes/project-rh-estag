import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { SupervisorService } from 'src/app/services/supervisor.service';
import { Supervisor } from 'src/app/shared/models/supervisor.model';

@Component({
  selector: 'app-supervisor',
  templateUrl: './supervisor.page.html',
  styleUrls: ['./supervisor.page.scss'],
})
export class SupervisorPage implements OnInit {

  supervisores: Supervisor[] = [];

  constructor(private supervisorService: SupervisorService,private navCtrl: NavController) { }

  ngOnInit() {
    
    this.supervisorService.getSupervisorPorEstagiarioId().subscribe(
      (supervisores: Supervisor[]) => {
        this.supervisores = supervisores;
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
