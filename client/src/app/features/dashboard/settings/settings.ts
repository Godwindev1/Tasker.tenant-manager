import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface LinkedAccount {
  provider: 'google' | 'microsoft';
  label: string;
  email: string | null;
  connected: boolean;
}

interface PasswordRule {
  label: string;
  met: boolean;
}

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

  // --- Change password ---
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly confirmPassword = signal('');
  readonly isUpdatingPassword = signal(false);

  readonly hasMinLength = computed(() => this.newPassword().length >= 12);
  readonly hasUppercase = computed(() => /[A-Z]/.test(this.newPassword()));
  readonly hasSpecialChar = computed(() => /[^A-Za-z0-9]/.test(this.newPassword()));

  readonly isNewPasswordValid = computed(
    () => this.hasMinLength() && this.hasUppercase() && this.hasSpecialChar(),
  );

  readonly passwordsMatch = computed(
    () => this.confirmPassword().length > 0 && this.newPassword() === this.confirmPassword(),
  );

  readonly canSubmitPassword = computed(
    () =>
      this.currentPassword().length > 0 &&
      this.isNewPasswordValid() &&
      this.passwordsMatch() &&
      !this.isUpdatingPassword(),
  );

  readonly passwordChecklist = computed<PasswordRule[]>(() => [
    { label: 'Minimum 12 characters', met: this.hasMinLength() },
    { label: 'At least one uppercase character', met: this.hasUppercase() },
    { label: 'At least one special character', met: this.hasSpecialChar() },
  ]);

  updateCurrentPassword(event: Event): void {
    this.currentPassword.set((event.target as HTMLInputElement).value);
  }

  updateNewPassword(event: Event): void {
    this.newPassword.set((event.target as HTMLInputElement).value);
  }

  updateConfirmPassword(event: Event): void {
    this.confirmPassword.set((event.target as HTMLInputElement).value);
  }

  submitPasswordUpdate(): void {
    if (!this.canSubmitPassword()) return;
    this.isUpdatingPassword.set(true);
    // TODO: wire to the real password-change endpoint (mirrors the ApiKeysService pattern)
    setTimeout(() => {
      this.isUpdatingPassword.set(false);
      this.currentPassword.set('');
      this.newPassword.set('');
      this.confirmPassword.set('');
    }, 600);
  }

  // --- Two-factor authentication ---
  readonly is2faEnabled = signal(true);

  toggle2fa(): void {
    this.is2faEnabled.update((enabled) => !enabled);
    // TODO: POST /api/tenant/2fa/toggle
  }

  requestTestCode(): void {
    // TODO: reuses the OTP-send pattern from the 2FA challenge screen
  }

  // --- Linked sign-in methods ---
  readonly linkedAccounts = signal<LinkedAccount[]>([
    {
      provider: 'google',
      label: 'Google Account',
      email: 'admin@neutraloperator.io',
      connected: true,
    },
    { provider: 'microsoft', label: 'Microsoft Entra ID', email: null, connected: false },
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