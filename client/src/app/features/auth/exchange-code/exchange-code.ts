import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Route } from '@angular/router';

@Component({
  selector: 'app-exchange-code',
  imports: [],
  templateUrl: './exchange-code.html',
  styleUrl: './exchange-code.css',
})
export class ExchangeCodeComponent {
  // ExchangeCodeComponent
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');

    if (!code) {
      this.router.navigate(['/auth/login'], { queryParams: { error: 'missing_code' } });
      return;
    }

    this.authService.exchangeCode(code).subscribe({
      next: (res) => {
        //this.router.navigate(['/dashboard']); -> expected when the page is ready 
        this.router.navigate(['dashboard/api-keys']);
      },
      error: () => this.router.navigate(['/auth/login'], { queryParams: { error: 'exchange_failed' } })
    });
  }
}
