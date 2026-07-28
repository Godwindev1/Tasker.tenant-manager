import { Routes } from '@angular/router';
import { SignupComponent } from './features/auth/signup/signup.component';
import { OnboardingComponent } from './features/auth/onboarding/start/onboarding.component';

export const routes: Routes = [
  { path: 'auth/signup', component: SignupComponent },
  { path: 'auth/onboard', component: OnboardingComponent },
  { path: '', redirectTo: 'auth/signup', pathMatch: 'full' }
];
