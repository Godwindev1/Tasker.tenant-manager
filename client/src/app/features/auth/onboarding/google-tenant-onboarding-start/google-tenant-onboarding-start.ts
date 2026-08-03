// google-setup.component.ts
import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-google-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './google-tenant-onboarding-start.html',
})
export class GoogleSetupComponent {
  title = 'Complete your setup';
  description = 'Just a few details to finish setting up your workspace.';

  email = signal('');
  businessName = '';
  industry = '';
  selectedTeamSize: string | null = null;
  isLeaving = signal(false);
  isSubmitting = signal(false);

  industries = ['Retail', 'Technology', 'Healthcare', 'Finance', 'Hospitality', 'Other'];
  teamSizeOptions = [
    { id: 'solo', label: 'Just me' },
    { id: 'small', label: '2–10' },
    { id: 'medium', label: '11–50' },
    { id: 'large', label: '50+' },
  ];

  ButtonState = computed(() => (this.isSubmitting() ? 'Setting up…' : 'Continue'));

  get canContinue(): boolean {
    return !!this.businessName.trim() && !!this.industry && !!this.selectedTeamSize && !this.isSubmitting();
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tenantSetup: AuthService
  ) {
    const params = this.route.snapshot.queryParamMap;
    this.email.set(params.get('email') ?? '');
    this.businessName = params.get('suggestedName') ?? '';
  }

  selectTeamSize(id: string) {
    this.selectedTeamSize = id;
  }

  onContinue() {
    if (!this.canContinue) return;
    this.isSubmitting.set(true);

    this.tenantSetup
      .completeGoogleSetup(
        this.businessName,
        this.industry,
        this.selectedTeamSize!,
      )
      .subscribe({
        next: () => {
          this.isLeaving.set(true);
          setTimeout(() => this.router.navigate(['/auth/login']), 250);
        },
        error: () => this.isSubmitting.set(false),
      });
  }
}