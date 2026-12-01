import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import {
  ApiResponse,
  AuthResponse,
  CaptchaData,
  ChangePasswordRequest,
  ChangeUsernameRequest,
  ForgotPasswordRequest,
  LoginRequest,
  PasswordCheckResponse,
  RegisterRequest,
  SecurityQuestion,
  TemporaryPasswordResponse
} from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class SentinelAuthService {

  // Easily configurable API root for Railway, Docker, or localhost
  private readonly API_URL = (window as any).SENTINEL_API_URL || 'http://localhost:8081/api/v1';

  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('sentinel_auth_user');
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('sentinel_auth_user');
      }
    }
  }

  public get currentUserValue(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  public isAuthenticated(): boolean {
    return !!this.getToken();
  }

  public getToken(): string | null {
    return localStorage.getItem('sentinel_jwt_token');
  }

  public getCaptcha(): Observable<ApiResponse<CaptchaData>> {
    return this.http.get<ApiResponse<CaptchaData>>(`${this.API_URL}/auth/captcha`);
  }

  public getSecurityQuestions(): Observable<ApiResponse<SecurityQuestion[]>> {
    return this.http.get<ApiResponse<SecurityQuestion[]>>(`${this.API_URL}/auth/security-questions`);
  }

  public register(request: RegisterRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.API_URL}/auth/register`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data);
        }
      })
    );
  }

  public login(request: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.API_URL}/auth/login`, request).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.setSession(res.data);
        }
      })
    );
  }

  public forgotPassword(request: ForgotPasswordRequest): Observable<ApiResponse<TemporaryPasswordResponse>> {
    return this.http.post<ApiResponse<TemporaryPasswordResponse>>(`${this.API_URL}/auth/forgot-password`, request);
  }

  public checkPasswordStrength(password: string, email?: string): Observable<ApiResponse<PasswordCheckResponse>> {
    const params = email ? `?email=${encodeURIComponent(email)}` : '';
    return this.http.post<ApiResponse<PasswordCheckResponse>>(`${this.API_URL}/auth/check-password${params}`, { password });
  }

  public changePassword(request: ChangePasswordRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.API_URL}/users/change-password`, request, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(() => this.logout()) // Policy: forces re-login
    );
  }

  public changeUsername(request: ChangeUsernameRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.API_URL}/users/change-username`, request, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(() => this.logout()) // Policy: forces re-login
    );
  }

  public logout(): void {
    localStorage.removeItem('sentinel_jwt_token');
    localStorage.removeItem('sentinel_refresh_token');
    localStorage.removeItem('sentinel_auth_user');
    this.currentUserSubject.next(null);
  }

  private setSession(auth: AuthResponse): void {
    localStorage.setItem('sentinel_jwt_token', auth.token);
    localStorage.setItem('sentinel_refresh_token', auth.refreshToken);
    localStorage.setItem('sentinel_auth_user', JSON.stringify(auth));
    this.currentUserSubject.next(auth);
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
}
