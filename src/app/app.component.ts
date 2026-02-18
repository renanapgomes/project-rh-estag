import { Component, OnInit, OnDestroy, NgZone } from '@angular/core';
import { MenuController } from '@ionic/angular';
import { LocalStorageService } from './services/local-storage.service';
import { Router } from '@angular/router';
import { InactivityService } from './services/inactivity.service';
import { AuthSyncService } from './services/auth-sync.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  isAuthenticated: boolean = false;

  constructor(
    private router: Router,
    private menu: MenuController,
    public localStorageService: LocalStorageService,
    private inactivityService: InactivityService,
    private authSync: AuthSyncService,
    private ngZone: NgZone
  ) {}

  closeMenu() {
    this.menu.close();
  }

  sair() {
    this.localStorageService.adminRole = false;
    this.menu.close();
    this.localStorageService.removerDadosServidor();
    this.inactivityService.stopInactivityTimer();
    this.authSync.sendLogout();
    this.ngZone.run(() => this.router.navigate(['/login']));
  }

  ngOnInit() {
    this.authSync.onMessage((msg) => {

      switch (msg.type) {
        case 'LOGIN':
          if (msg.user) {
            this.localStorageService.setUser(msg.user);
            this.isAuthenticated = true;
            this.inactivityService.startInactivityTimer();
          }
          break;
        case 'LOGOUT':
        case 'FORCE_LOGOUT':
          this.handleLogout();
          break;
        case 'UPDATE_USER':
          if (msg.user) {
            this.localStorageService.setUser(msg.user);
            this.isAuthenticated = true;
            this.inactivityService.startInactivityTimer();
            this.ngZone.run(() => this.router.navigate(['/home']));
          }
          break;
        case 'NEW_USER_LOGIN':
          localStorage.setItem('sessionId', msg.sessionId!);
          localStorage.setItem('userId', msg.userId!);
          if (msg.user) {
            this.localStorageService.setUser(msg.user);
          }
          this.isAuthenticated = true;
          this.inactivityService.startInactivityTimer();
          window.location.reload();
          break;
      }
    });

    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
      this.isAuthenticated = true;
    }
  }

  private handleLogout() {
    this.localStorageService.clearUserSilently();
    this.isAuthenticated = false;
    this.inactivityService.stopInactivityTimer();
    this.menu.close();
    localStorage.removeItem('SID');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('sessionId');
    localStorage.removeItem('auth-user');
    this.ngZone.run(() => this.router.navigate(['/login']));
  }

  ngOnDestroy() {
    this.inactivityService.stopInactivityTimer();
  }
}