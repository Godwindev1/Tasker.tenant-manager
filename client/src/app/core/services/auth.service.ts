// core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';


interface ApiKeyResponse {
  success: boolean;
}

interface Requires2FAResponse {
  success: false;
  requires2FA: true;
  email: string;
}

type LoginResponse = ApiKeyResponse | Requires2FAResponse;


//TODO:  PATHS SHOULD BE PULLED FROM SOME SORT OF CONFIG NOT HARD CODED NOT DONE AS OF August 2nd 2026

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  register(email: string, password: string, BusinessName: string, tenantName: string, teamsize: string | null = null) {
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
    return this.http.post<LoginResponse>("http://localhost:4000/api/tenant/login", {
        email: email,
        password: password 
    }); 
  }

  Logout()
  {
    return this.http.post("http://localhost:4000/api/tenant/logout", {});     
  }
  

   exchangeCode(code: string)
   {
      return this.http.post("http://localhost:4000/api/tenant/exchange-code", {
        code: code
      });
   }

   //TODO BETWEEN THIS AND    register(email: string, password: string, BusinessName: string, tenantName: string, teamsize: string | null = null) 
   //They Both hit the same Tenant management backend there is currently an confusion in what data is collected tenantname, businessname etc 
   // this are all dummy data right now in future the required tenant data will be clarified and this routes, the backend, BFF and onboarding UI (plus google onboarding UI ) 
   //will accurately reflect this 
   completeGoogleSetup(businessName:string, industry: string, teamSize: string)
   {
      return this.http.post("http://localhost:4000/api/tenant/google-setup", {
        tenantName: businessName,
        businessName: businessName,
      });
   }

   Verify2FA(Email:string, Code: string)
   {
      return this.http.post("http://localhost:4000/api/tenant/Verify2FA", {
        Email: Email,
        Code: Code,
      });
   }

   Resend2FACode(Email: string)
   {
      return this.http.post("http://localhost:4000/api/tenant/Send2FA", {
        email: Email,
      });
   }

   SendTestCode2FA() {
   return this.http.post<{ message: string }>("http://localhost:4000/api/tenant/send-2fa-test", {});
   }
 
   VerifyTestCode2FA(Code: string) {
     return this.http.post<{ verified: boolean }>("http://localhost:4000/api/tenant/verify-2fa-test", {
       Code: Code,
     });
   }


   ForgotPassword(Email: string )
   {
      return this.http.post("http://localhost:4000/api/tenant/RequestResetPassword", {
        email: Email,
      });
   }

  ConfirmReset( userId:string, resetToken: string,  NewPassword: string)
   {
      return this.http.post("http://localhost:4000/api/tenant/ResetPassword", {
        userId: userId,
        resetToken: resetToken,
        NewPassword: NewPassword,      
      });
   }

  RemoveGoogle()
  {
     return this.http.post("http://localhost:4000/api/tenant/Google/remove", {});
  }

  AddPasswordAccount(email: string)
  {
    return this.http.post("http://localhost:4000/api/tenant/Password/link-password", {email})
  }

  RemovePasswordAccount()
  {
    // /api/tenant/Password/remove-password
    return this.http.post("http://localhost:4000/api/tenant/Password/remove-password", {});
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