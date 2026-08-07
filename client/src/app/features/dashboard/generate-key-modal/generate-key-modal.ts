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
    this.generate.emit({
      name: this.keyName().trim(),
      environment: this.environment(),
      expiration: this.expiration(),
    });
    this.visible.set(false);
  }
}