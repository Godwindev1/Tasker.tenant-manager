import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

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

  router = inject(Router);
  get f()
  {
    return this.Loginform.controls;
  }

  onGoogleAuth(): void {
    window.location.href = 'http://localhost:4000/api/tenant/google';
  }

  onAuthenticate(): void {
    this.authservice.Login(this.Loginform.controls.email.value ?? '', this.f.accessKey.value ?? '')
    .subscribe({
        next: (res) => this.router.navigate(['dummy']),
        error: (err) => console.error('login failed', err),
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}