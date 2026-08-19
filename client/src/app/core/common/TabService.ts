import { Injectable, signal, computed } from '@angular/core';

export enum CurrentTabSelectors {
  APIKEYSTAB = "API Keys",
  SECURITYSETTINGSTAB = "Security",
}

@Injectable({
  providedIn: 'root', // Makes the service a singleton accessible anywhere
})
export class TabCommunicationService {
  // 1. Define a private writeable signal holding the active tab enum value
  private activeTabSignal = signal<CurrentTabSelectors | null>(null);

  // 2. Expose a public read-only signal that components can listen to
  readonly activeTab = this.activeTabSignal.asReadonly();

  /**
   * Updates the current active tab selection.
   * Both child components can call this method.
   */
  setActiveTab(tab: CurrentTabSelectors) {
    this.activeTabSignal.set(tab);
  }

  /**
   * Resets the active tab selection (optional cleanup).
   */
  clearActiveTab() {
    this.activeTabSignal.set(null);
  }
}
