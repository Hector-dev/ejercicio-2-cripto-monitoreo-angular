import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CryptoPrice, PriceAlert } from '../models/crypto.model';
import { CryptoCardComponent } from './crypto-card.component';

@Component({
  selector: 'app-crypto-list',
  standalone: true,
  imports: [CryptoCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="crypto-list">
      @for (crypto of cryptos; track crypto.id) {
        <app-crypto-card
          [crypto]="crypto"
          [alertThreshold]="getAlertThreshold(crypto.id)"
          (alertThresholdChange)="onAlertChange($event)">
        </app-crypto-card>
      }
    </div>
  `,
  styles: [`
    .crypto-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      padding: 8px 0 0;
    }

    @media (max-width: 768px) {
      .crypto-list {
        grid-template-columns: 1fr;
        gap: 16px;
      }
    }
  `]
})
export class CryptoListComponent {
  @Input({ required: true }) cryptos: CryptoPrice[] = [];
  @Input() alerts: PriceAlert[] = [];
  @Output() alertThresholdChange = new EventEmitter<{ cryptoId: string; threshold: number }>();

  getAlertThreshold(cryptoId: string): number | undefined {
    return this.alerts.find(alert => alert.cryptoId === cryptoId)?.threshold;
  }

  onAlertChange(event: { cryptoId: string; threshold: number }): void {
    this.alertThresholdChange.emit(event);
  }
}
