import { Component, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { GenerateApiKeyModalComponent, GenerateKeyPayload } from './generate-key-modal/generate-key-modal';
import { KeyRevealComponent } from './key-reveal-modal/key-reveal-modal';
import { ApiKeysService } from '../../core/services/ApiKeys.service';
import { AuthService } from '../../core/services/auth.service';
import { TabCommunicationService } from '../../core/common/TabService';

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
  private KeysService = inject(ApiKeysService); 
  isModalOpen = signal(false);
  isRevealOpen = signal(false);
  
  tabService = inject(TabCommunicationService);
  authService = inject(AuthService);
  ApiKey = signal("");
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
     this.KeysService.refetch();
  }

  onGenerateKey(payload: GenerateKeyPayload) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    //EXPIRATION IS SET WITH PLACEOLDER VALUE UNTIL I FIX THE ISSUES WITH ITS TYPE FROM GENERATE-KEY-MODAL Aug 7th
    this.KeysService.GenerateApiKey(payload.name, payload.environment, futureDate).subscribe(
      {
        next: (res) => { 
          this.ApiKey.set(res.apiKey);
          this.openRevealModal();
        }
      }
    );
    console.log('generate key', payload);
    
  }

  private router = inject(Router);

  onLogout(){
    this.authService.Logout().subscribe( {
      next: () => { 
       this.router.navigate(['auth/login']); 
      },
      error: (err) => console.error(err)
    });
  }
}