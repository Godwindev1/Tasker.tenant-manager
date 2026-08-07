import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-api-key-reveal-modal',
  standalone: true,
  templateUrl: 'key-reveal-modal.html',
  styleUrl: 'key-reveal-modal.css'
})
export class KeyRevealComponent {
  isOpen = input<boolean>(false);
  apiKey = input<string>('tenant_live_8f93a102b4e5c6d7e8f9');
  close = output<void>();

  copied = signal(false);

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.apiKey());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  onBackdropClick(event: MouseEvent): void {
    this.close.emit();
  }
}