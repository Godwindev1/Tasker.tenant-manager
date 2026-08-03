import { Component, ElementRef, QueryList, ViewChildren, Output, EventEmitter, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'two-factor-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './two-factor.html',
  styleUrls: ['./two-factor.css']
})
export class TwoFactorAuthComponent implements OnInit, OnDestroy {
  otpForm: FormGroup;
  resendCountdown = signal(30);
  canResend = signal(false);
  
  private timerInterval: any;

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  private authservice = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  constructor(private fb: FormBuilder) {
    this.otpForm = this.fb.group({
      digits: this.fb.array(
        Array(6).fill('').map(() => this.fb.control('', [Validators.required, Validators.pattern('^[0-9]$')]))
      )
    });
  }

  get digitsArray(): FormArray {
    return this.otpForm.get('digits') as FormArray;
  }

  ngOnInit(): void {
    this.startResendTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  startResendTimer(): void {
    this.canResend.set(false);
    this.resendCountdown.set(30);
    this.clearTimer();
    this.timerInterval = setInterval(() => {
      if (this.resendCountdown() > 0) {
        this.resendCountdown.update(v => v - 1);
      } else {
        this.canResend.set(true);
        this.clearTimer();
      }
    }, 1000);
  }

  clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    // Handle single character typed
    if (value.length > 0) {
      const lastChar = value.slice(-1);
      if (/^\d$/.test(lastChar)) {
        this.digitsArray.at(index).setValue(lastChar);
        if (index < 5) {
          const nextInput = this.otpInputs.toArray()[index + 1];
          nextInput?.nativeElement.focus();
        }
      } else {
        this.digitsArray.at(index).setValue('');
      }
    }

    this.checkAndEmitSubmit();
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      const currentVal = this.digitsArray.at(index).value;
      if (!currentVal && index > 0) {
        const prevInput = this.otpInputs.toArray()[index - 1];
        prevInput?.nativeElement.focus();
        this.digitsArray.at(index - 1).setValue('');
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.otpInputs.toArray()[index - 1].nativeElement.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.otpInputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text')?.trim() || '';
    if (/^\d{6}$/.test(pastedData)) {
      pastedData.split('').forEach((char, i) => {
        this.digitsArray.at(i).setValue(char);
      });
      this.otpInputs.toArray()[5]?.nativeElement.focus();
      this.checkAndEmitSubmit();
    }
  }

  checkAndEmitSubmit(): void {
    if (this.otpForm.valid) {
      const code = this.digitsArray.value.join('');
      this.authservice.Verify2FA(this.route.snapshot.queryParamMap.get('email') ?? "", code)
      .subscribe({
        next: (res) => { 
           this.router.navigate(['dashboard/api-keys']);
        },
        error: (err) => console.error('login failed', err),
      });
    }
  }

  onResendCode(): void {
    if (!this.canResend) return;
    this.startResendTimer();
    
    this.authservice.Resend2FACode(this.route.snapshot.queryParamMap.get('email') ?? "").subscribe({ 
      error: (err) => console.error('Resend 2FA failed', err)
    });
    
  }
}