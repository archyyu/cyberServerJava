import { Injectable, inject, signal, computed } from '@angular/core';
import { ApiService } from './api.service';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  // State
  private _isAuthenticated = signal<boolean>(false);
  private _user = signal<any>(null);
  private _token = signal<string>('');

  // Public signals
  isAuthenticated = this._isAuthenticated.asReadonly();
  user = this._user.asReadonly();
  token = this._token.asReadonly();

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      this._token.set(token);
      this._user.set(JSON.parse(user));
      this._isAuthenticated.set(true);
    }
  }

  handleLogin(gid: number, account: string, password: string): void {
    this.api.login(gid, account, password).subscribe({
      next: (response) => {
        const user = {
          userid: response.userid,
          gid: response.gid,
          account: response.account,
          token: response.token
        };
        
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(user));
        
        this._token.set(response.token);
        this._user.set(user);
        this._isAuthenticated.set(true);
        
        this.snackBar.open('Login successful!', 'Close', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.snackBar.open('Login failed. Please check your credentials.', 'Close', { duration: 3000 });
      }
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    this._token.set('');
    this._user.set(null);
    this._isAuthenticated.set(false);
    
    this.snackBar.open('Logged out successfully.', 'Close', { duration: 3000 });
    this.router.navigate(['/login']);
  }

  getUser(): any {
    return this._user();
  }

  getToken(): string {
    return this._token();
  }

  isAuth(): boolean {
    return this._isAuthenticated();
  }
}
