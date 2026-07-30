import { Routes } from '@angular/router';
import { SignupComponent } from './features/auth/signup/signup.component';
import { OnboardingComponent } from './features/auth/onboarding/start/onboarding.component';
import { SuccessComponent } from './features/auth/onboarding/success/success';
import { TenantLoginComponent } from './features/auth/login/login';

export const routes: Routes = [
  { path: 'auth/signup', component: SignupComponent },
  { path: 'auth/onboard', component: OnboardingComponent },
  { path: 'auth/onboard-success', component: SuccessComponent },
  { path: 'auth/login', component: TenantLoginComponent },
  //call back routes for google login
  { path: 'auth/google-auth', redirectTo: 'auth/ExchangeCode' }, //will need new Page for exchange code
  { path: 'auth/google-setup', component: OnboardingComponent }, //will need new component for Google Based Onboarding 

  { path: '', redirectTo: 'auth/signup', pathMatch: 'full' }
];
