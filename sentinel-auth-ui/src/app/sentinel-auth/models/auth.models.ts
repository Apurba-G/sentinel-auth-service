export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  captchaId: string;
  captchaAnswer: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  roles?: string[];
  securityAnswers?: Record<string, string>;
  dynamicAttributes?: Record<string, any>;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  tokenType: string;
  id: string;
  email: string;
  username: string;
  roles: string[];
  mustChangePassword: boolean;
  mnemonicRecoveryPhrase?: string;
  backupRecoveryCodes?: string[];
  dynamicAttributes?: Record<string, any>;
}

export interface SecurityQuestion {
  id: string;
  questionText: string;
  active: boolean;
}

export interface CaptchaData {
  captchaId: string;
  captchaImageBase64: string;
  expiresInSeconds: string;
}

export interface ForgotPasswordRequest {
  identifier: string;
  recoveryMethod: 'RECOVERY_PHRASE' | 'BACKUP_CODE' | 'SECURITY_QUESTION';
  recoveryValue?: string;
  questionId?: string;
  securityAnswer?: string;
  captchaId: string;
  captchaAnswer: string;
}

export interface TemporaryPasswordResponse {
  temporaryPassword: string;
  expiresAt: string;
  message: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangeUsernameRequest {
  newUsername: string;
  currentPassword: string;
}

export interface PasswordCheckResponse {
  score: number;
  rating: 'WEAK' | 'MODERATE' | 'STRONG' | 'EXCELLENT';
  foundInBreachedList: boolean;
  repeatedInHistory: boolean;
  feedback: string[];
}
