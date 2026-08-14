import { ChangeDetectionStrategy, Component, computed, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService, SettingsDto } from '../../../core/services/Settings.Service';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

interface LinkedAccount {
  provider: string;
  label: string;
  email: string | null;
  connected: boolean;
}

interface PasswordRule {
  label: string;
  met: boolean;
}

  type TwoFaMethod = 'email' | 'authenticator';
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
  // Account overview — swap for a real AccountService lookup once wired up
  readonly userId = signal('');
  readonly email = signal('');
  readonly lastLogin = signal('');
  readonly LastIP = signal<string>('');
  submitted = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  private fb = inject(FormBuilder);  
  requestForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  get f() {
    return this.requestForm.controls;
  }

  private settingsService = inject(SettingsService);
  private authService = inject(AuthService);

  ngOnInit(): void {
    
    this.settingsService.GetSettings().subscribe(
      {
        next: (res) => {
          this.userId.set(res.returnedTenantID);
          this.email.set(res.emailAddress);
          this.is2faEnabled.set(res.is2FAEnabled);
          this.LastIP.set(res.lastLoginIp ?? 'SHIT');
          this.lastLogin.set(res.lastLoginAt + 'Z');

          this.requestForm.patchValue({
            email: res.emailAddress
          });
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

    // TODO: point at the real endpoint, e.g. this.authservice.requestPasswordReset(email)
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

  // input or fetched from tenant record — method-aware, not hardcoded
  twoFaMethod = input<TwoFaMethod>('email');

  testState = signal<TestState>('idle');
  testCode = signal('');
  testError = signal<string | null>(null);

  methodIcon = computed(() => this.twoFaMethod() === 'email' ? 'mail' : 'device');
  methodLabel = computed(() => this.twoFaMethod() === 'email' ? 'Email Code' : 'Authenticator App');

  requestTestCode() {
    this.testState.set('sending');
    this.testError.set(null);
    //this.authService.sendTestCode().subscribe({
    //  next: () => this.testState.set('awaiting'),
    //  error: () => { this.testState.set('error'); this.testError.set('Could not send code. Try again.'); }
    //});
  }

  verifyTestCode() {
    this.testState.set('verifying');
    //this.authService.verifyTestCode(this.testCode()).subscribe({
    //  next: () => this.testState.set('success'),
    //  error: () => { this.testState.set('error'); this.testError.set('Incorrect code.'); }
    //});
  }

  resetTest() {
    this.testState.set('idle');
    this.testCode.set('');
    this.testError.set(null);
  }

  // --- Linked sign-in methods ---
  readonly linkedAccounts = signal<LinkedAccount[]>([
    {
      provider: 'google',
      label: 'Google Account',
      email: 'admin@neutraloperator.io',
      connected: true,
    },
    { provider: 'Email Login', label: 'Email + password ', email: null, connected: false },
  ]);

  readonly connectedCount = computed(
    () => this.linkedAccounts().filter((account) => account.connected).length,
  );

  isSoleSignInMethod(account: LinkedAccount): boolean {
    return account.connected && this.connectedCount() === 1;
  }

  removeAccount(provider: LinkedAccount['provider']): void {
    const account = this.linkedAccounts().find((a) => a.provider === provider);
    if (!account || this.isSoleSignInMethod(account)) return; // guardrail: can't drop the only method

    this.linkedAccounts.update((accounts) =>
      accounts.map((a) => (a.provider === provider ? { ...a, connected: false, email: null } : a)),
    );
  }

  connectAccount(_provider: LinkedAccount['provider']): void {
    // TODO: for Google this must be a real navigation (BFF res.redirect), not a fetch —
    // the OAuth correlation cookie has to be held by the browser, not the Node process.
  }
}