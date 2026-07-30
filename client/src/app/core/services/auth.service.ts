// core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface LoginRedirectResponse {
  url: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  register(email: string, password: string, BusinessName: string, tenantName: string) {
      return this.http.post("http://localhost:4000/api/tenant/register", {
        tenantName: tenantName,
        businessName: BusinessName,
        email: email,
        password: password 
      }
      )
  }

  Login(email: string, password: string)
  {
    return this.http.post("http://localhost:4000/api/tenant/login", {
        email: email,
        password: password 
      }); 
    }
  
   googleLogin() {
    return this.http.get<LoginRedirectResponse>("http://localhost:4000/api/tenant/google"); 
   }
}