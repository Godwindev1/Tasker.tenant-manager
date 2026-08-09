import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Response {
    apiKey: string;
}

export interface ApiKeyDto {
  id: string;
  keyPrefix: string;
  keyName : string;
  lastFour: string;
  createdAt: string;      // ISO string over the wire
  expiryDate: string;
  revokedAt: string;
  lastUsedAt: string | null;
  isRevoked: boolean;
  isActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class ApiKeysService {
  constructor(private http: HttpClient) {}


    GenerateApiKey(Name:string, prefix: string, expiry?: Date | string | null) {
    // Converts JS Date or string to ISO-8601 (e.g. "2026-08-07T17:47:52.000Z") or sends explicit null
    const formattedExpiry = expiry ? new Date(expiry).toISOString() : null;

    return this.http.post<Response>("http://localhost:4000/api/tenant/Api-keys/generate", {
        Prefix: prefix,
        Expiry: formattedExpiry,
        Name:Name
    });
    }

    RevokeAPiKey(id: string)
    {
       return this.http.post<Response>(`http://localhost:4000/api/tenant/Api-keys/${id}/revoke`, {});
    }

    private _keys = signal<ApiKeyDto[]>([]);
    readonly keys = this._keys.asReadonly();

    GetApikeys()
    {
        return this.http.get<Array<ApiKeyDto>>("http://localhost:4000/api/tenant/Api-keys/GetKeys");
    }

    refetch(): void {
    this.GetApikeys().subscribe({
      next: (res) => this._keys.set(res),
      error: (err) => console.error('Failed to refetch API keys', err),
    });
  }
}
