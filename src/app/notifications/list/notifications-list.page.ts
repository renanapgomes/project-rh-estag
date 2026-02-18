import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationsService, Notifications } from 'src/app/services/notifications.service'; 

@Component({
  selector: 'app-notifications-list',
  templateUrl: './notifications-list.page.html',
  styleUrls: ['./notifications-list.page.scss'],
})
export class NotificationsListPage implements OnInit {
  notificacoes: Notifications[] = [];

  constructor(
    private notificationsService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit() {
    this.carregarNotificacoes();
  }

  carregarNotificacoes() {
    this.notificationsService.listarNotificacoes().subscribe((data) => {
      this.notificacoes = data;
    });
  }

abrirDetalheNotificacao(idServidor: number) {
  const notificacao = this.notificacoes.find(n => n.idServidor === idServidor);

  if (notificacao) {
    const navegarParaDetalhe = () => {
      this.router.navigate(['/notifications', idServidor], {
        state: { notificacao }
      });
    };

    if (notificacao.idSituacao === 35 && notificacao.lida === 0) {
      this.notificationsService.marcarComoLida().subscribe({
        next: () => {
          notificacao.lida = 1;
          navegarParaDetalhe();
        },
        error: (err) => {
          console.error('Erro ao marcar notificação como lida:', err);
          navegarParaDetalhe();
        }
      });
    } else {
      navegarParaDetalhe();
    }
  }
}


  goBack() {
    this.router.navigate(['/home']);
  }
}