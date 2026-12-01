import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SentinelAuthService } from '../../services/sentinel-auth.service';
import { ChangePasswordRequest, ChangeUsernameRequest, PasswordCheckResponse } from '../../models/auth.models';
import { AntiScreenCaptureDirective } from '../../directives/anti-screen-capture.directive';

@Component({
  selector: 'sentinel-user-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, AntiScreenCaptureDirective],
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss']
})
export class UserSettingsComponent {

  @Output() logoutToLogin = new EventEmitter<void>();

  activeTab: 'PASSWORD' | 'USERNAME' | 'CHECK' = 'PASSWORD';

  passwordForm: ChangePasswordRequest = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  usernameForm: ChangeUsernameRequest = {
    newUsername: '',
    currentPassword: ''
  };

  testPasswordCandidate: string = '';
  passwordAnalysis: PasswordCheckResponse | null = null;

  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private authService: SentinelAuthService) {}

  setTab(tab: 'PASSWORD' | 'USERNAME' | 'CHECK'): void {
    this.activeTab = tab;
    this.successMessage = '';
    this.errorMessage = '';
  }

  onChangePassword(): void {
    if (!this.passwordForm.currentPassword || !this.passwordForm.newPassword || !this.passwordForm.confirmPassword) {
      this.errorMessage = 'Please complete all password fields.';
      return;
    }
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.errorMessage = 'New password and confirmation password do not match.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.changePassword(this.passwordForm).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message || 'Password changed. Redirecting to login...';
        setTimeout(() => this.logoutToLogin.emit(), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Password update failed.';
      }
    });
  }

  onChangeUsername(): void {
    if (!this.usernameForm.newUsername || !this.usernameForm.currentPassword) {
      this.errorMessage = 'New username and current password are required.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.changeUsername(this.usernameForm).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message || 'Username changed. Redirecting to login...';
        setTimeout(() => this.logoutToLogin.emit(), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Username update failed.';
      }
    });
  }

  onAnalyzePassword(): void {
    if (!this.testPasswordCandidate) return;

    const email = this.authService.currentUserValue?.email;
    this.authService.checkPasswordStrength(this.testPasswordCandidate, email).subscribe({
      next: (res) => {
        if (res.success) {
          this.passwordAnalysis = res.data;
        }
      }
    });
  }
}
