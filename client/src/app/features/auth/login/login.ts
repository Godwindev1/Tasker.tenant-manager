import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class TenantLoginComponent {
  showPassword = false;

  public authservice = inject(AuthService);
  private fb = inject(FormBuilder);

  Loginform = this.fb.group({
    email: ['', Validators.email],
    accessKey: [''],
  }) 

  get f()
  {
    return this.Loginform.controls;
  }

  onGoogleAuth(): void {
    // Wire this up to your OAuth flow
    this.authservice.googleLogin().subscribe(
      {
        next: (res: { url: string }) => {
          console.log('Redirecting user to Google...', res.url);
          // Force the browser to navigate to the Google login screen
          window.location.href = res.url;   
        },
        error: (err) => console.log('Error', err)
      }
    );
  }

  onAuthenticate(): void {
    this.authservice.Login(this.Loginform.controls.email.value ?? '', this.f.accessKey.value ?? '')
    .subscribe({
        next: (res) => console.log('Logged in', res),
        error: (err) => console.error('login failed', err),
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}