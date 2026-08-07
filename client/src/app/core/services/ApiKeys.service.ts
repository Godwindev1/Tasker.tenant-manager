import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Response {
    apiKey: string;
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
}
