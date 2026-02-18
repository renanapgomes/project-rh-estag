import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController, ToastController } from '@ionic/angular';
import { LocalStorageService } from '../services/local-storage.service';
import { AuthSyncService } from '../services/auth-sync.service';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
})
export class LoginPage implements OnInit {
  autenticado = false;
  usuario = 'Usuário';
  email = 'usuario@email.com';
  idUsuario = 'id';
  loggedIn: boolean = false;

  constructor(
    private router: Router,
    private menu: MenuController,
    public localStorageService: LocalStorageService,
    private toastController: ToastController,
    private authSync: AuthSyncService
  ) {}

  closeMenu() {
    this.menu.close();
  }

  ngOnInit() {
    this.loggedIn = this.localStorageService.loggedIn;
  }

  async exibirMensagem(mensagem: string, tipo: 'sucesso' | 'erro') {
    const cor = tipo === 'sucesso' ? 'success' : 'danger';
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 4000,
      position: 'bottom',
      color: cor
    });

    toast.present();
  }

  async login() {
    this.localStorageService.login();
  }

  sair() {
    this.localStorageService.removerDadosServidor();
    this.authSync.sendLogout();
    this.router.navigate(['/login']);
  }
}