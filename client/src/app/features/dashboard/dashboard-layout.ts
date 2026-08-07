import { Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { GenerateApiKeyModalComponent, GenerateKeyPayload } from './generate-key-modal/generate-key-modal';
import { KeyRevealComponent } from './key-reveal-modal/key-reveal-modal';

/**
 * App shell: persistent sidebar + topbar around routed page content.
 * Nested routes render inside <router-outlet>. See design plan §3/§4.
 */
@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, GenerateApiKeyModalComponent, KeyRevealComponent],
  templateUrl: `./dashboard-layout.html`,
})
export class ShellLayoutComponent {

  isModalOpen = signal(false);
  isRevealOpen = signal(false);

  generateModal = viewChild<GenerateApiKeyModalComponent>('generateModal');
  
  openModal() {
    this.isModalOpen.set(true);

    setTimeout(() => {
      this.generateModal()?.open();
    });
  }

   onModalClosed() {
    this.isModalOpen.set(false);
  }

  openRevealModal() {
    this.isRevealOpen.set(true);
  }

  onRevealModalClosed(){
    this.isRevealOpen.set(false);
  }

  onGenerateKey(payload: GenerateKeyPayload) {
    // wire to your BFF/API call here — I've scoped this to UI only
    console.log('generate key', payload);
    this.openRevealModal();
  }
}