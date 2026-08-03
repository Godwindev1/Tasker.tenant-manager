import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

type KeyStatus = 'live' | 'active' | 'expiring' | 'revoked';

interface ApiKeyRow {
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

@Component({
  selector: 'api-keys',
  standalone: true,
  imports: [CommonModule],
  templateUrl: `./api-keys.html`,
  styleUrl: `./api-keys.css`,
})
export class ApiKeysComponent {
  statusStyle = (status: KeyStatus) => STATUS_STYLES[status];

  keys: ApiKeyRow[] = [
    { name: 'Production Service', maskedKey: 'sk_live_····9a2f', status: 'live', created: 'Oct 24, 2023', expires: 'Never', lastUsed: '2m ago' },
    { name: 'Staging Environment', maskedKey: 'sk_test_····4c82', status: 'active', created: 'Nov 12, 2023', expires: 'Never', lastUsed: '1h ago' },
    { name: 'Temporary Integration', maskedKey: 'sk_temp_····b7e1', status: 'expiring', created: 'Jan 05, 2024', expires: 'in 3 days', expiresUrgent: true, lastUsed: '14h ago' },
    { name: 'Legacy Analytics API', maskedKey: 'sk_live_····01fa', status: 'revoked', created: 'Aug 15, 2022', expires: '', revokedOn: 'Sep 30, 2023' },
  ];
}