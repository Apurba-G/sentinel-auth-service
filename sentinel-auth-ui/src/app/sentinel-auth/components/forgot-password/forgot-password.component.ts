import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SentinelAuthService } from '../../services/sentinel-auth.service';
import { CaptchaData, ForgotPasswordRequest, SecurityQuestion, TemporaryPasswordResponse } from '../../models/auth.models';
import { AntiScreenCaptureDirective } from '../../directives/anti-screen-capture.directive';

@Component({
  selector: 'sentinel-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, AntiScreenCaptureDirective],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {

  @Output() navigateToLogin = new EventEmitter<void>();

  recoveryMethod: 'RECOVERY_PHRASE' | 'BACKUP_CODE' | 'SECURITY_QUESTION' = 'RECOVERY_PHRASE';

  request: ForgotPasswordRequest = {
    identifier: '',
    recoveryMethod: 'RECOVERY_PHRASE',
    recoveryValue: '',
    questionId: '',
    securityAnswer: '',
    captchaId: '',
    captchaAnswer: ''
  };

  securityQuestions: SecurityQuestion[] = [];
  captchaData: CaptchaData | null = null;
  tempPasswordResult: TemporaryPasswordResponse | null = null;

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private authService: SentinelAuthService) {}

  ngOnInit(): void {
    this.refreshCaptcha();
    this.loadSecurityQuestions();
  }

  setMethod(method: 'RECOVERY_PHRASE' | 'BACKUP_CODE' | 'SECURITY_QUESTION'): void {
    this.recoveryMethod = method;
    this.request.recoveryMethod = method;
    this.errorMessage = '';
  }

  refreshCaptcha(): void {
    this.request.captchaAnswer = '';
    this.authService.getCaptcha().subscribe({
      next: (res) => {
        if (res.success) {
          this.captchaData = res.data;
          this.request.captchaId = res.data.captchaId;
        }
      }
    });
  }

  loadSecurityQuestions(): void {
    this.authService.getSecurityQuestions().subscribe({
      next: (res) => {
        if (res.success) {
          this.securityQuestions = res.data;
          if (res.data.length > 0) {
            this.request.questionId = res.data[0].id;
          }
        }
      }
    });
  }

  onSubmit(): void {
    if (!this.request.identifier || !this.request.captchaAnswer) {
      this.errorMessage = 'Please provide your account identifier and solve the CAPTCHA.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.forgotPassword(this.request).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.data) {
          this.tempPasswordResult = res.data;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Password recovery verification failed.';
        this.refreshCaptcha();
      }
    });
  }
}
