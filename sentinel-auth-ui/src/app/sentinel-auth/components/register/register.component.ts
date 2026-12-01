import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SentinelAuthService } from '../../services/sentinel-auth.service';
import { RegisterRequest, SecurityQuestion, AuthResponse } from '../../models/auth.models';
import { AntiScreenCaptureDirective } from '../../directives/anti-screen-capture.directive';

export interface DynamicFormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'email';
  options?: string[];
  required?: boolean;
}

@Component({
  selector: 'sentinel-register',
  standalone: true,
  imports: [CommonModule, FormsModule, AntiScreenCaptureDirective],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  @Input() customFields: DynamicFormField[] = [
    { key: 'department', label: 'Department / Organization', type: 'text', required: false },
    { key: 'employeeId', label: 'Staff / Client ID', type: 'text', required: false }
  ];

  @Output() registrationComplete = new EventEmitter<AuthResponse>();
  @Output() navigateToLogin = new EventEmitter<void>();

  formData: RegisterRequest = {
    email: '',
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    dynamicAttributes: {},
    securityAnswers: {}
  };

  securityQuestions: SecurityQuestion[] = [];
  selectedQuestionId: string = '';
  securityAnswer: string = '';

  isLoading: boolean = false;
  errorMessage: string = '';

  // Master Recovery Key Dialog
  showRecoveryDialog: boolean = false;
  registeredUser: AuthResponse | null = null;
  copiedNotice: string = '';

  constructor(private authService: SentinelAuthService) {}

  ngOnInit(): void {
    this.authService.getSecurityQuestions().subscribe({
      next: (res) => {
        if (res.success && res.data.length > 0) {
          this.securityQuestions = res.data;
          this.selectedQuestionId = res.data[0].id;
        }
      }
    });
  }

  onSubmit(): void {
    if (!this.formData.email || !this.formData.username || !this.formData.password) {
      this.errorMessage = 'Email, Username, and Password are required.';
      return;
    }

    if (this.selectedQuestionId && this.securityAnswer) {
      this.formData.securityAnswers = {
        [this.selectedQuestionId]: this.securityAnswer
      };
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register(this.formData).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.data) {
          this.registeredUser = res.data;
          this.showRecoveryDialog = true;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Registration failed.';
      }
    });
  }

  copyMnemonic(): void {
    if (this.registeredUser?.mnemonicRecoveryPhrase) {
      navigator.clipboard.writeText(this.registeredUser.mnemonicRecoveryPhrase);
      this.copiedNotice = 'Master recovery phrase copied to clipboard!';
      setTimeout(() => this.copiedNotice = '', 3000);
    }
  }

  finishRegistration(): void {
    this.showRecoveryDialog = false;
    if (this.registeredUser) {
      this.registrationComplete.emit(this.registeredUser);
    }
  }
}
