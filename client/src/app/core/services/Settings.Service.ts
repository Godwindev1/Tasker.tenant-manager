import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface SignInMethodStatusDto {
  method: string;
  isConnected: boolean;
  canRemove: boolean;
}

export interface SettingsDto {
  emailAddress: string;
  emailVerified: boolean;
  returnedTenantID: string;
  is2FAEnabled: boolean;
  signInMethods: SignInMethodStatusDto[];
  lastLoginAt: string
  lastLoginIp?: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
    constructor(private http: HttpClient) {}

    private _settings = signal<SettingsDto | null>(null);
    readonly settings = this._settings.asReadonly();

    GetSettings() {
        return this.http.get<SettingsDto>("http://localhost:4000/api/tenant/Settings");
    }

    refetch(): void {
        this.GetSettings().subscribe({
        next: (res) => this._settings.set(res),
        error: (err) => console.error('Failed to refetch settings', err),
        });
    }

    Enable2FA() {
    return this.http.post<{ message: string }>("http://localhost:4000/api/tenant/Enable2FA", {});
    }

    Disable2FA() {
    return this.http.post<{ message: string }>("http://localhost:4000/api/tenant/Disable2FA", {});
    }

    Toggle2FA(currentlyEnabled: boolean) {
    return currentlyEnabled ? this.Disable2FA() : this.Enable2FA();
    }


    sendVerificationMail(email: string) {
      return this.http.post(`http://localhost:4000/api/tenant/SendVerificationMail`, {UserEmail: email});
    } 

    VerifyEmail(code: string)
    {
       return this.http.post<{ verified: boolean }>("http://localhost:4000/api/tenant/ConfirmEmail", {
       Code: code,
     });
    }


}