import { ChangeDetectionStrategy, Component, computed, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService, SettingsDto } from '../../../core/services/Settings.Service';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { CurrentTabSelectors, TabCommunicationService } from '../../../core/common/TabService';

interface LinkedAccount {
  provider: string;
  label: string;
  email: string | null;
  connected: boolean;
  Icon: string;
}


  type TwoFaMethod = 'email';
  type TestState = 'idle' | 'sending' | 'awaiting' | 'verifying' | 'success' | 'error';


@Component({
  selector: 'app-security-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecuritySettingsComponent implements OnInit {
// --- Email verification ---
verifyLoading = signal(false);
verifySubmitted = signal(false);
verifyErrorMessage = signal<string | null>(null);
isVerified = signal(false); // set from user profile/session on init

verifyCode = signal('');
verifyCodeState = signal<'idle' | 'verifying' | 'error'>('idle');
verifyCodeError = signal<string | null>(null);

onVerifySubmit(): void {
  if (this.verifyForm.invalid) {
    this.verifyForm.markAllAsTouched();
    return;
  }

  this.verifyLoading.set(true);
  this.verifyErrorMessage.set(null);

  this.settingsService.sendVerificationMail(this.email()).subscribe({
    next: () => {
      this.verifyLoading.set(false);
      this.verifySubmitted.set(true);
    },
    error: (err) => {
      this.verifyLoading.set(false);
      this.verifyErrorMessage.set(
        err?.error?.message ?? 'Could not send verification email. Please try again.'
      );
    }
  });
}

submitVerifyCode(): void {
  this.verifyCodeState.set('verifying');
  this.verifyCodeError.set(null);

  this.settingsService.VerifyEmail(this.verifyCode()).subscribe({
    next: (res) => {
      if (res.verified) {
        this.isVerified.set(true);
      } else {
        this.verifyCodeState.set('error');
        this.verifyCodeError.set('Incorrect code.');
      }
    },
    error: () => {
      this.verifyCodeState.set('error');
      this.verifyCodeError.set('Incorrect or expired code.');
    }
  });
}

resendVerifyCode(): void {
  this.verifySubmitted.set(false);
  this.verifyCode.set('');
  this.verifyCodeState.set('idle');
  this.verifyCodeError.set(null);
}
  
  readonly userId = signal('');
  readonly email = signal('');
  readonly lastLogin = signal('');
  readonly LastIP = signal<string>('');
  submitted = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  ConnectMethodErrorMessage = signal<string | null>(null);

  private fb = inject(FormBuilder);  
  requestForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  verifyForm =this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });
;
  get f() {
    return this.requestForm.controls;
  }

  private settingsService = inject(SettingsService);
  private authService = inject(AuthService);
  private ActiveRoute = inject(ActivatedRoute);
  tabService = inject(TabCommunicationService);

  ngOnInit(): void {
    //Link Error is set by The Backend link Google Login
    this.tabService.setActiveTab(CurrentTabSelectors.SECURITYSETTINGSTAB);
    const LinkErrorCodes = ['Couldnt Access This Account', 'Email mismatch Between Google Account and Existing Tenant Account ', 'Already Linked', 'link Failed']
    const Index = this.ActiveRoute.snapshot.queryParamMap.get('linkError')  ?? null;
    this.ConnectMethodErrorMessage.set(
      LinkErrorCodes[parseInt(Index ?? '-1')] ?? null
    );

    this.settingsService.GetSettings().subscribe(
      {
        next: (res) => {
          this.userId.set(res.returnedTenantID);
          this.email.set(res.emailAddress);
          this.is2faEnabled.set(res.is2FAEnabled);
          this.LastIP.set(res.lastLoginIp ?? 'SHIT');
          this.lastLogin.set(res.lastLoginAt + 'Z');
          this.isVerified.set(res.emailVerified ?? false);

          this.requestForm.patchValue({
            email: res.emailAddress
          });

          this.verifyForm.patchValue({
            email: res.emailAddress
          });


          //Must use the same Email
          res.signInMethods.map((value, index) => {
            this.linkedAccounts().push(
              {provider: value.method, label: value.method, Icon: value.method.slice(0, 1).toLocaleUpperCase(), connected: value.isConnected, email: value.isConnected ? res.emailAddress : '' } 
            )
          })


        }
      }
    );
  }

  // --- Reset password -----
  onSubmit() {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService.ForgotPassword(this.f.email.value ?? "")
    .subscribe(
      {
        next: () => { this.loading.set(false); this.submitted.set(true);  setTimeout(() => this.submitted.set(false), 3000);},
        error: (err) => { this.loading.set(false); this.errorMessage.set('Too many requests for this account. Try again shortly'); },
      }
    );
  }
 
  // --- Two-factor authentication ---
  readonly is2faEnabled = signal(false);

  toggle2fa(): void {
    if(!this.is2faEnabled()){
      this.settingsService.Enable2FA().subscribe({
        next: (res) => 
        {
          console.log("Enable 2FA", res);
          this.is2faEnabled.update((enabled) => !enabled);
        }
      });
    }
    else{
      this.settingsService.Disable2FA().subscribe({
        next: (res) => 
        {
          console.log("Disable 2FA", res);
          this.is2faEnabled.update((enabled) => !enabled);
        }
      });
    }

  }

  twoFaMethod = input<TwoFaMethod>('email');
  testState = signal<TestState>('idle');
  testCode = signal('');
  testError = signal<string | null>(null);


  requestTestCode() {
    this.testState.set('sending');
    this.testError.set(null);
    this.authService.SendTestCode2FA().subscribe({
      next: () => this.testState.set('awaiting'),
      error: () => { this.testState.set('error'); this.testError.set('Could not send code. Try again.'); }
    });
  }

  verifyTestCode() {
    this.testState.set('verifying');
    this.authService.VerifyTestCode2FA(this.testCode()).subscribe({
      next: () => this.testState.set('success'),
      error: () => { this.testState.set('error'); this.testError.set('Incorrect code.'); }
    });
  }

  resetTest() {
    this.testState.set('idle');
    this.testCode.set('');
    this.testError.set(null);
  }

  // --- Linked sign-in methods ---
  readonly linkedAccounts = signal<LinkedAccount[]>([]);

  readonly connectedCount = computed(
    () => this.linkedAccounts().filter((account) => account.connected).length,
  );

  isSoleSignInMethod(account: LinkedAccount): boolean {
    return account.connected && this.connectedCount() === 1;
  }

  removeAccount(provider: LinkedAccount['provider']): void {
    const account = this.linkedAccounts().find((a) => a.provider === provider);
    if (!account || this.isSoleSignInMethod(account)) return; // guardrail: can't drop the only method

    if(provider === 'google' )
    {
      console.log("Remove Google ");
      this.authService.RemoveGoogle().subscribe({
        next: () => 
        {
          this.linkedAccounts.update((accounts) =>
            accounts.map((a) => (a.provider === provider ? { ...a, connected: false, email: null } : a)),
          );
        }
      });
    }
    else if (provider === 'password')
    {
      console.log("Remove Password ");
      this.authService.RemovePasswordAccount().subscribe({
        next: () => 
        {
          this.linkedAccounts.update((accounts) =>
            accounts.map((a) => (a.provider === provider ? { ...a, connected: false, email: null } : a)),
          );
        }
      });
    }
    
  }

  connectAccount(_provider: string): void {
    if(_provider === 'google' )
    {
      window.location.href = 'http://localhost:4000/api/tenant/Google/link';
    }
    else if (_provider === 'password')
    {
      this.authService.AddPasswordAccount(this.email()).subscribe({
        next: (res) => {

        }
      });
    }
  }
}