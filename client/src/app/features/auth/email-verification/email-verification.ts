import { Component, ElementRef, QueryList, ViewChildren, Output, EventEmitter, OnInit, OnDestroy, Input } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-email-verification',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './email-verification.html',
  styleUrls: ['./email-verification.css']
})
export class EmailVerificationComponent implements OnInit, OnDestroy {
  @Input() userEmail: string = 'operator@tenant.com';
  @Output() verify = new EventEmitter<string>();
  @Output() backToLogin = new EventEmitter<void>();

  verificationForm: FormGroup;
  resendCountdown = 45;
  canResend = false;
  isSending = false;
  private timerInterval: any;

  @ViewChildren('codeInput') codeInputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(private fb: FormBuilder) {
    this.verificationForm = this.fb.group({
      digits: this.fb.array(
        Array(6).fill('').map(() => this.fb.control('', [Validators.required, Validators.pattern('^[0-9]$')]))
      )
    });
  }

  get digitsArray(): FormArray {
    return this.verificationForm.get('digits') as FormArray;
  }

  ngOnInit(): void {
    this.startResendTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  startResendTimer(): void {
    this.canResend = false;
    this.resendCountdown = 45;
    this.clearTimer();
    this.timerInterval = setInterval(() => {
      if (this.resendCountdown > 0) {
        this.resendCountdown--;
      } else {
        this.canResend = true;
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

    if (value.length > 0) {
      const lastChar = value.slice(-1);
      if (/^\d$/.test(lastChar)) {
        this.digitsArray.at(index).setValue(lastChar);
        if (index < 5) {
          const nextInput = this.codeInputs.toArray()[index + 1];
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
        const prevInput = this.codeInputs.toArray()[index - 1];
        prevInput?.nativeElement.focus();
        this.digitsArray.at(index - 1).setValue('');
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.codeInputs.toArray()[index - 1].nativeElement.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.codeInputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text')?.trim() || '';
    if (/^\d{6}$/.test(pastedData)) {
      pastedData.split('').forEach((char, i) => {
        this.digitsArray.at(i).setValue(char);
      });
      this.codeInputs.toArray()[5]?.nativeElement.focus();
      this.checkAndEmitSubmit();
    }
  }

  checkAndEmitSubmit(): void {
    if (this.verificationForm.valid) {
      const code = this.digitsArray.value.join('');
      this.verify.emit(code);
    }
  }

  onResendEmail(): void {
    if (!this.canResend) return;
    this.isSending = true;
    setTimeout(() => {
      this.isSending = false;
      this.startResendTimer();
    }, 600);
  }
}