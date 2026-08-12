import { Routes } from '@angular/router';
import { SignupComponent } from './features/auth/signup/signup.component';
import { OnboardingComponent } from './features/auth/onboarding/start/onboarding.component';
import { SuccessComponent } from './features/auth/onboarding/success/success';
import { TenantLoginComponent } from './features/auth/login/login';
import { ExchangeCodeComponent } from './features/auth/exchange-code/exchange-code';
import { Dummy } from './features/auth/dummy/dummy';
import { GoogleSetupComponent } from './features/auth/onboarding/google-tenant-onboarding-start/google-tenant-onboarding-start';
import { ShellLayoutComponent } from './features/dashboard/dashboard-layout';
import { ApiKeysComponent } from './features/dashboard/api-keys/api-keys';
import { PasswordResetRequestComponent } from './features/auth/password-reset/request/request';
import { PasswordResetConfirmComponent } from './features/auth/password-reset/confirm/confirm';
import { TwoFactorAuthComponent } from './features/auth/2FA/two-factor';
import { EmailVerificationComponent } from './features/auth/email-verification/email-verification';
import { authGuard } from './core/Guard/Auth.Guard';
import { SecuritySettingsComponent } from './features/dashboard/settings/settings';

export const routes: Routes = [
  { path: 'auth/signup', component: SignupComponent },
  { path: 'auth/onboard', component: OnboardingComponent },
  { path: 'auth/onboard-success', component: SuccessComponent },
  { path: 'auth/login', component: TenantLoginComponent },
  //call back routes for google login
  { path: 'auth/exchange-code', component: ExchangeCodeComponent },
  { path: 'auth/google-setup', component: GoogleSetupComponent }, 
  { path: 'auth/forgot-password', component: PasswordResetRequestComponent },
  { path: 'auth/confirm-reset', component: PasswordResetConfirmComponent },
  { path: 'auth/2FA', component: TwoFactorAuthComponent },
  { path: 'auth/email-verification', component: EmailVerificationComponent },
  

  {
    path: 'dashboard',
    component: ShellLayoutComponent,
    canActivate: [authGuard],//Addition for Auth Guard TO TEST
    children: [
      { path: 'api-keys', component: ApiKeysComponent,   },
      { path: 'security', component: SecuritySettingsComponent },
    ], 
  },

  { path: 'dummy', component: Dummy },  

  { path: '', redirectTo: 'auth/signup', pathMatch: 'full' }
];
