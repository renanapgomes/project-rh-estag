import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { NotificationsService, Notifications } from '../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
})
export class NotificationsPage implements OnInit {
  notificacao!: Notifications;
  justificativa: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private notificationsService: NotificationsService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    const idServidor = this.route.snapshot.paramMap.get('id');
    const navigation = this.router.getCurrentNavigation();
    const notificacaoFromState = navigation?.extras?.state?.[`notificacao`];

    if (notificacaoFromState) {
      this.notificacao = notificacaoFromState;
    }
  }

  async tomarCiencia() {
    const justificativaEnviar = this.justificativa && this.justificativa.trim() ? this.justificativa.trim() : undefined;
    console.log('Justificativa enviada:', justificativaEnviar, 'Tipo:', typeof justificativaEnviar);
    this.notificationsService.tomarCiencia(justificativaEnviar)
      .subscribe(async () => {
        const toast = await this.toastCtrl.create({
          message: 'Você registrou sua ciência com sucesso!',
          duration: 2000,
          color: 'success'
        });
        toast.present();
        
        this.router.navigate(['/home']).then(() => {
          window.location.reload(); 
        });
      });
  }

  async abrirModalRecorrer() {
    if (!this.justificativa || this.justificativa.trim() === '') {
      const alert = await this.alertCtrl.create({
        header: 'Atenção',
        message: 'É necessário preencher a justificativa para recorrer.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Confirmação',
      message: 'Deseja realmente enviar o pedido de reconsideração?',
      buttons: [
        { text: 'Não', role: 'cancel' },
        { text: 'Sim', handler: () => this.recorrer() }
      ]
    });

    await alert.present();
  }

  async recorrer() {
  this.notificationsService.recorrer(this.justificativa)
    .subscribe(async () => {
      const toast = await this.toastCtrl.create({
        message: 'Recurso enviado com sucesso!',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      
       this.router.navigate(['/home']).then(() => {
        window.location.reload();
      });
    });
}

  voltarHome() {
    this.router.navigate(['/home']);
  }
}