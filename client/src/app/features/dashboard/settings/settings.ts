import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators } from '@angular/forms';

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
  imports: [CommonModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecuritySettingsComponent {
  // Account overview — swap for a real AccountService lookup once wired up
  readonly userId = 'usr_98aXb2Q1';
  readonly email = 'admin@neutraloperator.io';
  readonly role = 'System Admin';
  readonly lastLogin = 'Today at 09:42 AM (IP: 192.168.1.1)';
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

 
  // --- Two-factor authentication ---
  readonly is2faEnabled = signal(true);

  toggle2fa(): void {
    this.is2faEnabled.update((enabled) => !enabled);
    // TODO: POST /api/tenant/2fa/toggle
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