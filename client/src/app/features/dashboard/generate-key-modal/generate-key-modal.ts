import { Component, EventEmitter, output, signal } from '@angular/core';

export interface GenerateKeyPayload {
  name: string;
  environment: 'live' | 'test';
  expiration: string | null;
}

@Component({
  selector: 'app-generate-api-key-modal',
  templateUrl: 'generate-key-modal.html',
  styleUrl: './generate-key-modal.css',
  exportAs: 'apiKeyModal'
})
export class GenerateApiKeyModalComponent {
  visible = signal(false);
  environments: ('live' | 'test')[] = ['live', 'test'];

  keyName = signal('');
  environment = signal<'live' | 'test'>('live');
  expiration = signal('30');

  close = output<void>();
  generate = output<GenerateKeyPayload>();

  open() {
    this.keyName.set('');
    this.environment.set('live');
    this.expiration.set('30');
    this.visible.set(true);
  }

  submit() {
  if (!this.keyName().trim()) return;

  const expirationValue = this.expiration();

  let expiration: string | null = null;

  if (expirationValue !== 'null') {
    const futureDate = new Date();
    futureDate.setDate(
      futureDate.getDate() + Number(expirationValue)
    );

    expiration = futureDate.toISOString();
  }

  this.generate.emit({
    name: this.keyName().trim(),
    environment: this.environment(),
    expiration
  });

    this.visible.set(false);
  }

 
}