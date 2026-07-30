import { Component,inject, signal  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { matchPasswordValidator } from './passwordMatchValidator';
import { delay, of, timer } from 'rxjs';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})

export class SignupComponent {
  loading = false;
  error = '';

   private fb = inject(FormBuilder);

  // Group form inputs and assign built-in validators
  profileForm = this.fb.group({
    password: ['', [
      Validators.required,
      Validators.minLength(6), // ASP.NET Identity default length
      Validators.pattern(/(?=.*[a-z])/), // Require lowercase
      Validators.pattern(/(?=.*[A-Z])/), // Require uppercase
      Validators.pattern(/(?=.*[0-9])/), // Require digit
      Validators.pattern(/(?=.*[^a-zA-Z0-9])/) // Require non-alphanumeric
    ]],
    confirmPassword: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]]
  },

  {
    // Pass custom validator to the group options object
    validators: [matchPasswordValidator('password', 'confirmPassword')] 
  }
);

 public isLeaving = signal(false);
 

  constructor(private auth: AuthService, private router: Router) {}

  get f() {
    return this.profileForm.controls;
  }

  SetisLeaving(value: boolean)
  {
    this.isLeaving.set(value);
  }

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.isLeaving.set(true);
    
    of(null).pipe(
      delay(320) //100 milliseconds 
    ).subscribe(() => {
     this.router.navigate(['/auth/onboard'], { queryParams: { email: this.profileForm.controls.email.value, password: this.f.password.value } })
   });
  }

  
  onGoogleSignup()
  {
      this.auth.googleLogin().subscribe(
      {
        next: (res: { url: string }) => {
          console.log('Redirecting user to Google...', res.url);
          // Force the browser to navigate to the Google login screen
          window.location.href = res.url;   
        },
        error: (err) => console.log('Error', err)
      }
    );
  }
}