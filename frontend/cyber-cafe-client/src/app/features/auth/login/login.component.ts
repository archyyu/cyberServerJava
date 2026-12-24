import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>
            <div class="title-container">
              <mat-icon color="primary">computer</mat-icon>
              <span>Cyber Cafe Management</span>
            </div>
          </mat-card-title>
          <mat-card-subtitle>Cashier Login</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
            <mat-form-field appearance="fill">
              <mat-label>Netbar ID (GID)</mat-label>
              <input matInput formControlName="gid" type="number" placeholder="Enter netbar ID">
              <mat-error *ngIf="loginForm.get('gid')?.hasError('required')">Netbar ID is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>Username</mat-label>
              <input matInput formControlName="account" placeholder="Enter username">
              <mat-error *ngIf="loginForm.get('account')?.hasError('required')">Username is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>Password</mat-label>
              <input matInput formControlName="password" type="password" placeholder="Enter password">
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required</mat-error>
            </mat-form-field>
            
            <div class="button-container">
              <button mat-raised-button color="primary" type="submit" [disabled]="loading()">
                <span *ngIf="!loading()">Login</span>
                <mat-spinner *ngIf="loading()" diameter="20"></mat-spinner>
              </button>
            </div>
          </form>
        </mat-card-content>
        
        <mat-card-actions>
          <div class="version-info">
            <small>v1.0.0</small>
          </div>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .login-card {
      width: 100%;
      max-width: 400px;
      border-radius: 8px;
    }
    
    .title-container {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;
    }
    
    .login-form {
      margin-top: 20px;
    }
    
    mat-form-field {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .button-container {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
    
    button {
      min-width: 120px;
    }
    
    .version-info {
      text-align: center;
      width: 100%;
      color: #666;
    }
    
    .mat-spinner {
      display: inline-block;
      margin-right: 8px;
    }
  `]
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup;
  loading = signal<boolean>(false);

  constructor() {
    this.loginForm = this.fb.group({
      gid: [1, [Validators.required]],
      account: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    // If already logged in, redirect to dashboard
    if (this.authService.isAuth()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading.set(true);
    
    const { gid, account, password } = this.loginForm.value;
    this.loading.set(true);
    this.authService.handleLogin(Number(gid), account, password);
  }
}
