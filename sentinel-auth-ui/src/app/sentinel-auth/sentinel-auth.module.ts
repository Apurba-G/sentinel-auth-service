import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { AntiScreenCaptureDirective } from './directives/anti-screen-capture.directive';
import { SentinelAuthService } from './services/sentinel-auth.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    UserSettingsComponent,
    AntiScreenCaptureDirective
  ],
  exports: [
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    UserSettingsComponent,
    AntiScreenCaptureDirective
  ],
  providers: [
    SentinelAuthService
  ]
})
export class SentinelAuthModule {}
