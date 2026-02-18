import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class InactivityService {
  private inactivityTimeout: any;
  private readonly INACTIVITY_TIME = 1000 * 60 * 1000; // 15 minutos em milissegundos

  constructor(private router: Router, private localStorageService: LocalStorageService) {}

  // Inicia o monitoramento de inatividade
  startInactivityTimer(): void {
    this.resetInactivityTimer();

    // Lista de eventos que indicam atividade do usuário
    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, () => this.resetInactivityTimer(), { passive: true });
    });
  }

  // Reinicia o temporizador de inatividade
  private resetInactivityTimer(): void {
    if (this.inactivityTimeout) {
      clearTimeout(this.inactivityTimeout);
    }

    // Define o temporizador para chamar o logout após o tempo de inatividade
    this.inactivityTimeout = setTimeout(() => {
      this.logout();
    }, this.INACTIVITY_TIME);
  }

  // Para o monitoramento de inatividade (usado ao deslogar ou quando não necessário)
  stopInactivityTimer(): void {
    if (this.inactivityTimeout) {
      clearTimeout(this.inactivityTimeout);
    }

    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.removeEventListener(event, () => this.resetInactivityTimer());
    });
  }

  // Realiza o logout utilizando o método existente do LocalStorageService
  private logout(): void {
    this.localStorageService.removerDadosServidor();
    this.router.navigate(['/login']);
  }
}