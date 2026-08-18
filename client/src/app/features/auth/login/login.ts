import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';



@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class TenantLoginComponent implements OnInit, OnDestroy {
  showPassword = false;
  UseInvalidCredentialsMessage = signal(false);
  public authservice = inject(AuthService);
  private fb = inject(FormBuilder);
 
  Loginform = this.fb.group({
    email: ['', Validators.email],
    accessKey: [''],
  }) 

  private routeSub!: Subscription;
  router = inject(Router);
  route = inject(ActivatedRoute);
  get f()
  {
    return this.Loginform.controls;
  }

  ngOnInit(): void {
    const EmailAddress = this.route.snapshot.queryParamMap.get('email') ?? "";
    this.f.email.setValue(EmailAddress ?? "");

    this.routeSub = this.route.queryParams.subscribe(params => {
      const Result = (this.route.snapshot.queryParamMap.get("Failed") === 'true' && true) ?? false;
      this.UseInvalidCredentialsMessage.set(Result);
    });
   
  }
  
  ngOnDestroy(): void {
    this.routeSub.unsubscribe();
  }

  onGoogleAuth(): void {
    window.location.href = 'http://localhost:4000/api/tenant/google';
  }

  onAuthenticate(): void {
    this.authservice.Login(this.Loginform.controls.email.value ?? '', this.f.accessKey.value ?? '')
    .subscribe({
        next: (res) => { 
          if ('requires2FA' in res) {
            // res is narrowed to Requires2FAResponse here
            this.router.navigate(['auth/2FA'], { 
               queryParams: { email: res.email} 
            });
          } else {
            this.router.navigate(['dashboard/api-keys']);
          }
        },
        error: (err) => {
          this.router.navigate(['auth/login'], { queryParams: {
            Failed: true
          } });
        } ,
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}