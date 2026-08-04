import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'password-reset-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './request.html',
  styleUrls: ['../shared.css'],
})
export class PasswordResetRequestComponent {
  private fb = inject(FormBuilder);
  private authservice = inject(AuthService);
  private router = inject(Router);

  /** true once the request has been sent successfully — swaps the card content */
  submitted = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  resendCooldown = signal(0);

  requestForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  get f() {
    return this.requestForm.controls;
  }

  onSubmit(): void {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    // TODO: point at the real endpoint, e.g. this.authservice.requestPasswordReset(email)
    this.authservice.ForgotPassword(this.f.email.value ?? "")
    .subscribe(
      {
        next: () => {
          this.submitted.set(true);
        },
        error: (err) => console.error("Password request failed", err)
      }
    );
  }

  onResend(): void {
    if (this.resendCooldown() > 0) return;
    this.onSubmit();
  }

  private startResendCooldown(): void {
    this.resendCooldown.set(30);
    const interval = setInterval(() => {
      this.resendCooldown.update((v) => v - 1);
      if (this.resendCooldown() <= 0) clearInterval(interval);
    }, 1000);
  }

  backToLogin(): void {
    this.router.navigate(['auth/login']);
  }
}