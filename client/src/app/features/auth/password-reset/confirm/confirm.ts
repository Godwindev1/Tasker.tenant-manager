import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

import { matchPasswordValidator } from '../../signup/passwordMatchValidator';

@Component({
  selector: 'app-password-reset-confirm',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './confirm.html',
  styleUrls: ['../shared.css'],
})
export class PasswordResetConfirmComponent {
  private fb = inject(FormBuilder);
  private authservice = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  showPassword = signal(false);
  showConfirm = signal(false);
  loading = signal(false);
  success = signal(false);
  errorMessage = signal<string | null>(null);

  // TODO: confirm this is how the reset token actually arrives (query param vs route param)
  private token = this.route.snapshot.queryParamMap.get('token') ?? '';

  resetForm = this.fb.group(
    {
      accessKey: ['', [
      Validators.required,
      Validators.minLength(6), // ASP.NET Identity default length
      Validators.pattern(/(?=.*[a-z])/), // Require lowercase
      Validators.pattern(/(?=.*[A-Z])/), // Require uppercase
      Validators.pattern(/(?=.*[0-9])/), // Require digit
      Validators.pattern(/(?=.*[^a-zA-Z0-9])/) // Require non-alphanumeric
    ]],
      confirmAccessKey: ['', [Validators.required]],
    },
    { validators: [matchPasswordValidator('accessKey', 'confirmAccessKey')] }
  );

  get f() {
    return this.resetForm.controls;
  }

  onSubmit(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const UserID = this.route.snapshot.queryParamMap.get('userId')
    const resetToken = this.route.snapshot.queryParamMap.get('resetToken')

    // TODO: point at the real endpoint, e.g. this.authservice.resetPassword(token, newPassword)
    this.authservice.ConfirmReset(UserID ?? "", resetToken ?? "", this.f.accessKey.value ?? "")
    .subscribe(
      {
        next: (res) => this.router.navigate(['auth/login']),
        error: (err) => console.error("Password reset failed", err)
      }
    );
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  toggleConfirmVisibility(): void {
    this.showConfirm.update((v) => !v);
  }
}