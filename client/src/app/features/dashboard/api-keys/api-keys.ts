import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OnInit, OnDestroy } from '@angular/core';
import { ApiKeyDto, ApiKeysService } from '../../../core/services/ApiKeys.service';
import { formatDate, formatRelative } from '../../../shared/utils/date-format.util';
import { CurrentTabSelectors, TabCommunicationService } from '../../../core/common/TabService';

type KeyStatus = 'live' | 'active' | 'expiring' | 'revoked';

interface ApiKeyRow {
  id: string;
  name: string;
  maskedKey: string;
  status: KeyStatus;
  created: string;
  expires: string;
  expiresUrgent?: boolean;
  lastUsed?: string;
  revokedOn?: string;
}

const STATUS_STYLES: Record<KeyStatus, { label: string; text: string; bg: string; border: string; dot: string }> = {
  live:     { label: 'Live',     text: '#E8A33D', bg: 'bg-[#E8A33D]/10', border: 'border-[#E8A33D]/20', dot: 'bg-[#E8A33D]' },
  active:   { label: 'Active',   text: '#10B981', bg: 'bg-[#10B981]/10', border: 'border-[#10B981]/20', dot: 'bg-[#10B981]' },
  expiring: { label: 'Expiring', text: '#F59E0B', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/20', dot: 'bg-[#F59E0B]' },
  revoked:  { label: 'Revoked',  text: '#EF4444', bg: 'bg-[#EF4444]/5',  border: 'border-[#EF4444]/10', dot: 'bg-[#EF4444]/60' },
};

// Active/live keys first, then expiring, then revoked (backend auto-revokes expired keys)
const STATUS_ORDER: Record<KeyStatus, number> = { live: 0, active: 0, expiring: 1, revoked: 2 };

@Component({
  selector: 'api-keys',
  standalone: true,
  imports: [CommonModule],
  templateUrl: `./api-keys.html`,
  styleUrl: `./api-keys.css`,
})
export class ApiKeysComponent implements OnInit, OnDestroy {
  statusStyle = (status: KeyStatus) => STATUS_STYLES[status];
  private keysService = inject(ApiKeysService);
  tabService = inject(TabCommunicationService);

  keys = computed(() =>
    this.keysService.keys()
      .map(toApiKeyRow)
      .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
  );

  // Revoke confirmation
  pendingRevoke = signal<ApiKeyRow | null>(null);
  isRevoking = signal(false);

  requestRevoke(key: ApiKeyRow) {
    this.pendingRevoke.set(key);
  }

  cancelRevoke() {
    this.pendingRevoke.set(null);
  }

  confirmRevoke() {
    const key = this.pendingRevoke();
    if (!key) return;
    this.isRevoking.set(true);
    this.keysService.RevokeAPiKey(key.id).subscribe({
      next: () => {
        this.keysService.refetch();
        this.isRevoking.set(false);
        this.pendingRevoke.set(null);
      },
      error: () => this.isRevoking.set(false),
    });
  }

  ngOnInit(): void {
    this.keysService.refetch();
    this.tabService.setActiveTab(CurrentTabSelectors.APIKEYSTAB);
  }

  ngOnDestroy(): void {}
}

// HELPERS
const EXPIRING_SOON_DAYS = 7;

function toApiKeyRow(dto: ApiKeyDto): ApiKeyRow {
  const status = mapStatus(dto);
  return {
    id: dto.id,
    name: dto.keyName,
    maskedKey: `${dto.keyPrefix}······${dto.lastFour}`,
    status,
    created: formatDate(dto.createdAt),
    expires: dto.expiryDate ? formatDate(dto.expiryDate) : 'Never',
    expiresUrgent: status === 'expiring',
    lastUsed: dto.lastUsedAt ? formatRelative(dto.lastUsedAt) : undefined,
    revokedOn: dto.isRevoked ? formatDate(dto.revokedAt) : undefined,
  };
}

function mapStatus(dto: ApiKeyDto): KeyStatus {
  if (dto.isRevoked) return 'revoked';
  if (isExpiringSoon(dto.expiryDate, EXPIRING_SOON_DAYS) && dto.expiryDate) return 'expiring';
  return dto.keyPrefix.startsWith('sk_live_') ? 'live' : 'active';
}

function isExpiringSoon(expiryDate: string, days: number): boolean {
  const expiry = new Date(expiryDate).getTime();
  const threshold = Date.now() + days * 24 * 60 * 60 * 1000;
  return expiry <= threshold;
}