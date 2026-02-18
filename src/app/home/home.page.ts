import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { CrachaService } from '../services/cracha.service';
import { Cracha } from '../shared/models/cracha.model';
import { AuthSyncService } from '../services/auth-sync.service';
import { AlertController } from '@ionic/angular';
import { NotificationsService, Notifications } from '../services/notifications.service';
import { interval, Subscription } from 'rxjs';


interface ValidarSessaoResponse {
  sid?: string;
  role: string;
  user?: {
    matricula?: string;
    id?: string;
    email?: string;
    [key: string]: any;
  };
}


interface HomeNotificacao {
  mensagem: string;
  dataExoneracao: Date;
  rota?: string;
  tipo: 'solicitacao' | 'ciente' | 'de acordo' | 'reconsideracao' | 'recorrido';
  idServidor: number;
  status: 'PENDENTE' | 'CIENTE' | 'RECORRIDO' | 'DE ACORDO' | 'RECONSIDERACAO' | 'DESCREDENCIAMENTO';
  justificativaGestor?: string | null; 
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss']
})
export class HomePage implements OnInit, OnDestroy {
  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  dadosCracha: Cracha = new Cracha();
  private sessionCheckTimeout: any;
  notifications: HomeNotificacao[] = [];
  private notificationCheckSubscription?: Subscription;
  private readonly NOTIFICATION_CHECK_INTERVAL = 30000; // 30 segundos

  constructor(
    private http: HttpClient,
    private router: Router,
    private crachaService: CrachaService,
    private authSync: AuthSyncService,
    private alertCtrl: AlertController,
    private notificationsService: NotificationsService
  ) {}

  ngOnInit(): void {
    this.validarSessao();
    this.setupAuthSync();
    this.carregarNotificacoes();
    this.iniciarVerificacaoPeriodicaNotificacoes();
  }

  ngOnDestroy(): void {
    if (this.notificationCheckSubscription) {
      this.notificationCheckSubscription.unsubscribe();
    }
  }

  private setupAuthSync() {
    this.authSync.onMessage((msg) => {
      if (msg.type === 'FORCE_LOGOUT' || msg.type === 'LOGOUT') {
        console.log('Recebida mensagem de logout em HomePage, executando logout');
        this.forceLogout();
      } else if (msg.type === 'UPDATE_USER' && msg.user) {
        console.log('Atualizando dados do usuário em HomePage:', msg.user);
        localStorage.setItem('userId', msg.userId || '');
        localStorage.setItem('auth-user', JSON.stringify(msg.user));
        this.carregarDadosCracha();
      }
    });
  }

  validarSessao() {
    this.http.get<ValidarSessaoResponse>(`${this.apiUrl}/validar-sessao`, {
      withCredentials: true
    }).subscribe({
      next: (res) => {
        if (res.sid) {
          const currentUserId = res.user?.matricula || 
                               res.user?.id || 
                               res.user?.email || 
                               res.sid;
          
          console.log('home', currentUserId);
          const previousUserId = localStorage.getItem('userId');
          
          if (previousUserId && previousUserId !== currentUserId) {
            console.log('Novo usuário detectado. Enviando NEW_USER_LOGIN:', {
              currentUserId,
              previousUserId
            });
            this.authSync.sendNewUserLogin(res.user || { id: currentUserId });
          } else if (!previousUserId) {
            localStorage.setItem('SID', res.sid);
            localStorage.setItem('role', res.role);
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userId', currentUserId);
            console.log('Sessão válida, userId atualizado:', currentUserId);
          } else {
            console.log('Sessão válida, userId já atualizado:', currentUserId);
          }
          
          console.log('Sessão válida');
          this.carregarDadosCracha();
        } else {
          console.log('Sessão inválida, redirecionando para login');
          this.router.navigate(['/login']);
        }
      },
      error: () => {
        console.error('Erro ao validar sessão');
        this.router.navigate(['/login']);
      }
    });
  }

  private forceLogout() {
    localStorage.removeItem('SID');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('sessionId');
    localStorage.removeItem('auth-user');
    this.router.navigate(['/login']);
  }

  private carregarDadosCracha() {
    this.crachaService.getCrachaDadosPorServidorId().subscribe(
      (dadosCracha: Cracha) => {
        this.dadosCracha = dadosCracha;
        console.log('Dados do crachá carregados:', dadosCracha);
      }
    );
  }

  async refreshPage() {
    window.location.reload();
  }

  carregarNotificacoes() {
    this.notificationsService.listarNotificacoes().subscribe({
      next: (response: Notifications[]) => {
        if (response && response.length > 0) {
          this.notifications = response.map(notificacao => {
            let mensagem = '';
            let tipo: 'solicitacao' | 'ciente' | 'reconsideracao' | 'de acordo' | 'aceite' = 'solicitacao';

            if (notificacao.justificativaGestor) {
              mensagem = 'Prezado/a Estagiário/a, você recebeu uma Reconsideração a respeito de seu Descredenciamento. Clique aqui para conferir.';
              tipo = 'reconsideracao';
            } else {
              switch (notificacao.status) {
                case 'DESCREDENCIAMENTO':
                  mensagem = 'Prezado/a Estagiário/a, existe uma notificação importante para você. Clique aqui para visualizar.';
                  tipo = 'solicitacao';
                  break;
                case 'CIENTE':
                  mensagem = 'Estagiário/a está ciente sobre o seu descredenciamento.';
                  tipo = 'ciente';
                  break;
                case 'RECORRIDO':
                  mensagem = 'Requisição de pedido de reconsideração de descredenciamento efetuado com sucesso.';
                  tipo = 'reconsideracao';
                  break;
                case 'DE ACORDO':
                  mensagem = 'Estagiário/a está ciente sobre o seu descredenciamento.';
                  tipo = 'de acordo';
                  break;  
                default:
                  mensagem = 'Notificação pendente.';
                  tipo = 'solicitacao';
              }
            }

            return {
              mensagem,
              dataExoneracao: new Date(notificacao.dataExoneracao),
              tipo,
              idServidor: notificacao.idServidor,
              status: notificacao.status,
              justificativaGestor: notificacao.justificativaGestor
            };
          });
        } else {
          this.notifications = [];
        }
      },
      error: (err) => {
        console.error('Erro ao carregar notificações:', err);
        this.notifications = [];
      }
    });
  }

  abrirNotificacao(notificacao: any) {
      this.router.navigate(['/notifications-list']);
  }

  /**
   * Inicia a verificação periódica de notificações no backend
   * Verifica a cada 30 segundos se existem novas notificações
   */
  private iniciarVerificacaoPeriodicaNotificacoes(): void {
    // Configura verificação periódica a cada 30 segundos
    this.notificationCheckSubscription = interval(this.NOTIFICATION_CHECK_INTERVAL)
      .subscribe(() => {
        this.carregarNotificacoes();
      });
  }
}