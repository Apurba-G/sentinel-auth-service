import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SentinelAuthService } from '../../services/sentinel-auth.service';
import { CaptchaData, LoginRequest, AuthResponse } from '../../models/auth.models';
import { AntiScreenCaptureDirective } from '../../directives/anti-screen-capture.directive';

@Component({
  selector: 'sentinel-login',
  standalone: true,
  imports: [CommonModule, FormsModule, AntiScreenCaptureDirective],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  @Output() loginSuccess = new EventEmitter<AuthResponse>();
  @Output() navigateToRegister = new EventEmitter<void>();
  @Output() navigateToForgot = new EventEmitter<void>();
  @Output() navigateToUnlock = new EventEmitter<void>();

  credentials: LoginRequest = {
    identifier: '',
    password: '',
    captchaId: '',
    captchaAnswer: ''
  };

  captchaData: CaptchaData | null = null;
  errorMessage: string = '';
  isLocked: boolean = false;
  lockoutMessage: string = '';
  isLoading: boolean = false;
  failedAttempts: number = 0;

  constructor(private authService: SentinelAuthService) {}

  ngOnInit(): void {
    this.refreshCaptcha();
  }

  refreshCaptcha(): void {
    this.credentials.captchaAnswer = '';
    this.authService.getCaptcha().subscribe({
      next: (res) => {
        if (res.success) {
          this.captchaData = res.data;
          this.credentials.captchaId = res.data.captchaId;
        }
      },
      error: () => {
        this.errorMessage = 'Failed to load CAPTCHA challenge. Please check connection.';
      }
    });
  }

  onSubmit(): void {
    if (!this.credentials.identifier || !this.credentials.password || !this.credentials.captchaAnswer) {
      this.errorMessage = 'Please complete all fields and solve the CAPTCHA.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.data) {
          this.failedAttempts = 0;
          this.loginSuccess.emit(res.data);
        }
      },
      error: (err) => {
        this.isLoading = false;
        const msg = err.error?.message || 'Authentication failed. Please verify credentials.';
        this.errorMessage = msg;
        this.refreshCaptcha(); // Refresh CAPTCHA on failure

        if (msg.includes('72 hours') || msg.includes('locked')) {
          this.isLocked = true;
          this.lockoutMessage = msg;
        } else {
          this.failedAttempts++;
        }
      }
    });
  }
}
