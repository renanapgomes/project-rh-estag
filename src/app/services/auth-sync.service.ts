import { Injectable, OnDestroy } from '@angular/core';

interface AuthMessage {
  type: 'LOGIN' | 'LOGOUT' | 'UPDATE_USER' | 'FORCE_LOGOUT' | 'NEW_USER_LOGIN';
  user?: any;
  sessionId?: string;
  userId?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthSyncService implements OnDestroy {
  private channel: BroadcastChannel | null = null;
  private callbacks: ((msg: AuthMessage) => void)[] = [];
  private storageListener: ((event: StorageEvent) => void) | null = null;
  private currentSessionId: string = '';

  constructor() {
    this.initializeCommunication();
    this.generateSessionId();
  }

  public getSessionId(): string {
    const sessionId = localStorage.getItem('sessionId') || this.currentSessionId;
    return sessionId;
  }

  private initializeCommunication() {
    if ('BroadcastChannel' in window && window.location.hostname === 'localhost') {
      this.channel = new BroadcastChannel('auth');
      this.channel.onmessage = (event) => {
        this.handleMessage(event.data);
      };
    } else {
      this.storageListener = (event: StorageEvent) => {
        if (event.key === 'auth-sync' && event.newValue) {
          try {
            const data = JSON.parse(event.newValue);
            if (data) {
              this.handleMessage(data);
            } else {
              console.log('Mensagem ignorada: dados inválidos');
            }
          } catch (error) {
            console.error('Erro ao processar mensagem do localStorage:', error);
          }
        }
      };
      window.addEventListener('storage', this.storageListener);
    }
  }

  private generateSessionId(): void {
    if (!localStorage.getItem('sessionId')) {
      this.currentSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('sessionId', this.currentSessionId);
    } else {
      this.currentSessionId = localStorage.getItem('sessionId')!;
    }
  }

  private handleMessage(message: AuthMessage) {

    if (message.type === 'NEW_USER_LOGIN') {
      this.currentSessionId = message.sessionId!;
      localStorage.setItem('sessionId', this.currentSessionId);
      localStorage.setItem('userId', message.userId!);
      if (message.user) {
        localStorage.setItem('auth-user', JSON.stringify(message.user));
      }
      this.notifyCallbacks({ type: 'UPDATE_USER', user: message.user, sessionId: message.sessionId, userId: message.userId });
    } else if (message.type === 'LOGOUT' || message.type === 'FORCE_LOGOUT') {
      this.notifyCallbacks({ type: 'FORCE_LOGOUT' });
    } else {
      console.log('Mensagem ignorada:', { type: message.type });
    }
    this.notifyCallbacks(message);
  }

  onMessage(callback: (msg: AuthMessage) => void) {
    this.callbacks.push(callback);
  }

  sendMessage(message: AuthMessage) {
    const messageWithSession = { ...message, sessionId: this.currentSessionId };
    if (this.channel) {
      this.channel.postMessage(messageWithSession);
    } else {
      localStorage.setItem('auth-sync', JSON.stringify(messageWithSession));
      setTimeout(() => {
        localStorage.removeItem('auth-sync');
      }, 100);
    }
    this.notifyCallbacks(message);
  }

  sendNewUserLogin(user: any) {
    const userId = user?.matricula || user?.id || user?.email || '';
    localStorage.setItem('userId', userId);
    this.sendMessage({ 
      type: 'NEW_USER_LOGIN', 
      user, 
      userId,
      sessionId: this.currentSessionId 
    });
  }

  sendLogin(user: any) {
    this.sendMessage({ type: 'LOGIN', user });
  }

  sendLogout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('sessionId');
    this.currentSessionId = '';
    this.sendMessage({ type: 'LOGOUT' });
  }

  sendUpdateUser(user: any) {
    this.sendMessage({ type: 'UPDATE_USER', user });
  }

  sendForceLogout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('sessionId');
    this.currentSessionId = '';
    this.sendMessage({ type: 'FORCE_LOGOUT' });
  }

  private notifyCallbacks(message: AuthMessage) {
    this.callbacks.forEach((callback) => callback(message));
  }

  ngOnDestroy() {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
    if (this.storageListener) {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = null;
    }
    this.callbacks = [];
  }
}