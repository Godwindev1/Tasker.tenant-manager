import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {  OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

interface TeamSizeOption {
  id: string;
  label: string;
}

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './onboarding.component.html',
})
export class OnboardingComponent {

    constructor(private auth: AuthService) {}

  title = 'Tell us about your business';
  description =
    'Set up your workspace by providing some basic details about your organization.';

  businessName = '';
  industry = '';
  industries = [
    'Software & Technology',
    'Finance',
    'Healthcare',
    'Retail & E-commerce',
    'Education',
    'Other',
  ];

  teamSizeOptions: TeamSizeOption[] = [
    { id: '1-10', label: '1-10' },
    { id: '11-50', label: '11-50' },
    { id: '51-200', label: '51-200' },
    { id: '200+', label: '200+' },
  ];
  selectedTeamSize: string | null = null;
  

  selectTeamSize(id: string): void {
    this.selectedTeamSize = id;
  }

  get canContinue(): boolean {
    return this.businessName.trim().length > 0 && !!this.industry && !!this.selectedTeamSize;
  }

  private route = inject(ActivatedRoute); 

  onContinue(): void {
    if (!this.canContinue) {
      return;
    }

      this.auth.register(
         this.route.snapshot.queryParamMap.get('email') ?? "",
         this.route.snapshot.queryParamMap.get('password') ?? "",
         this.businessName,
         this.businessName
        ).subscribe({
      next: (res) => console.log('Registered', res),
      error: (err) => console.error('Registration failed', err),
    });

    // wire up with Router.navigate(['/onboarding/step-2']) or emit an @Output()
    console.log('Continue', {
      email: this.route.snapshot.queryParamMap.get('email'),
      password: this.route.snapshot.queryParamMap.get('password'),
      businessName: this.businessName,
      industry: this.industry,
      teamSize: this.selectedTeamSize,
    });
  }
}