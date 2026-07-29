import { Component } from '@angular/core';

@Component({
  selector: 'app-success',
  standalone: true,
  templateUrl: './success.html',
  styleUrls: ['./success.css']
})
export class SuccessComponent {
  goToDashboard(): void {
    // wire up to router.navigate(['/dashboard']) as needed
  }
}