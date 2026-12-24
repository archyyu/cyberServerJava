import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="settings">
      <h1>Settings</h1>
      
      <mat-card>
        <mat-card-header>
          <mat-card-title>Profile Settings</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="settings-form">
            <mat-form-field appearance="fill">
              <mat-label>Username</mat-label>
              <input matInput formControlName="account" readonly>
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>Netbar ID</mat-label>
              <input matInput formControlName="gid" type="number" readonly>
            </mat-form-field>
            
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="profileForm.pristine">
                <mat-icon>save</mat-icon>
                Save
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
      
      <mat-card style="margin-top: 20px;">
        <mat-card-header>
          <mat-card-title>Change Password</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="settings-form">
            <mat-form-field appearance="fill">
              <mat-label>Current Password</mat-label>
              <input matInput formControlName="currentPassword" type="password">
              <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
                Current password is required
              </mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>New Password</mat-label>
              <input matInput formControlName="newPassword" type="password">
              <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('required')">
                New password is required
              </mat-error>
              <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">
                Password must be at least 6 characters
              </mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>Confirm New Password</mat-label>
              <input matInput formControlName="confirmPassword" type="password">
              <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('required')">
                Please confirm your password
              </mat-error>
              <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('mismatch')">
                Passwords do not match
              </mat-error>
            </mat-form-field>
            
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="passwordForm.invalid">
                <mat-icon>lock</mat-icon>
                Change Password
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
      
      <mat-card style="margin-top: 20px;">
        <mat-card-header>
          <mat-card-title>System Information</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="system-info">
            <div class="info-item">
              <span class="label">Application Version:</span>
              <span class="value">1.0.0</span>
            </div>
            <div class="info-item">
              <span class="label">Angular Version:</span>
              <span class="value">17.0.0</span>
            </div>
            <div class="info-item">
              <span class="label">Backend API:</span>
              <span class="value">http://localhost:18000/api/v1</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .settings {
      padding: 20px;
    }
    
    h1 {
      margin: 0 0 20px 0;
      color: #333;
    }
    
    mat-card {
      margin-bottom: 20px;
    }
    
    .settings-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    mat-form-field {
      width: 100%;
      max-width: 500px;
    }
    
    .form-actions {
      display: flex;
      gap: 8px;
    }
    
    .system-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    
    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #eee;
    }
    
    .info-item:last-child {
      border-bottom: none;
    }
    
    .label {
      color: #666;
    }
    
    .value {
      font-weight: 500;
    }
  `]
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  profileForm: FormGroup;
  passwordForm: FormGroup;

  constructor() {
    this.profileForm = this.fb.group({
      account: ['', [Validators.required]],
      gid: [0, [Validators.required]]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.profileForm.patchValue({
        account: user.account,
        gid: user.gid
      });
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      return;
    }
    
    // TODO: Implement profile save
    this.snackBar.open('Profile saved successfully!', 'Close', { duration: 3000 });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      return;
    }
    
    const { newPassword } = this.passwordForm.value;
    const user = this.authService.getUser();
    
    if (user) {
      // TODO: Implement password change API call
      console.log('Changing password for:', user.userid);
      this.snackBar.open('Password changed successfully!', 'Close', { duration: 3000 });
      this.passwordForm.reset();
    }
  }

  private passwordMatchValidator(form: FormGroup): any {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (newPassword !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
      return { mismatch: true };
    }
    
    form.get('confirmPassword')?.setErrors(null);
    return null;
  }
}
