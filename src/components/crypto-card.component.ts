import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoPrice } from '../models/crypto.model';
import { HighlightChangeDirective } from '../directives/highlight-change.directive';

@Component({
  selector: 'app-crypto-card',
  standalone: true,
  imports: [CommonModule, FormsModule, HighlightChangeDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="crypto-card" [class.alert-triggered]="isAlertTriggered">
      <header class="crypto-header">
        <h3>{{ crypto.symbol }}</h3>
        <span class="crypto-name">{{ crypto.name }}</span>
      </header>

      <div class="crypto-price" [appHighlightChange]="crypto.price">
        <span class="price-value">\${{ crypto.price.toFixed(2) }}</span>
        <span
          class="price-change"
          [class.positive]="crypto.changePercent > 0"
          [class.negative]="crypto.changePercent < 0">
          {{ crypto.changePercent > 0 ? '+' : '' }}{{ crypto.changePercent.toFixed(2) }}%
        </span>
      </div>

      <div class="crypto-stats" *ngIf="crypto.movingAverage && crypto.volatility">
        <div class="stat">
          <span class="stat-label">MA</span>
          <span class="stat-value">\${{ crypto.movingAverage.toFixed(2) }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Vol</span>
          <span class="stat-value">{{ crypto.volatility.toFixed(2) }}</span>
        </div>
      </div>

      <div class="alert-section">
        <label class="alert-label">Alerta de precio</label>
        <input
          type="number"
          class="alert-input"
          [value]="alertThreshold || ''"
          (input)="onAlertChange($event)"
          placeholder="Umbral (ej. 46000)">
      </div>
    </article>
  `,
  styles: [`
    .crypto-card {
      background: #1e1e2a;
      border-radius: 14px;
      padding: 20px;
      border: 1px solid rgba(63, 63, 80, 0.5);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .crypto-card:hover {
      border-color: rgba(34, 211, 238, 0.3);
    }

    .crypto-card.alert-triggered {
      border-color: #f87171;
      box-shadow: 0 0 0 1px #f87171, 0 8px 24px rgba(248, 113, 113, 0.15);
    }

    .crypto-header {
      margin-bottom: 16px;
    }

    .crypto-header h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: #f4f4f5;
    }

    .crypto-name {
      font-size: 0.8125rem;
      color: #71717a;
      display: block;
      margin-top: 2px;
    }

    .crypto-price {
      margin-bottom: 14px;
    }

    .price-value {
      display: block;
      font-size: 1.75rem;
      font-weight: 600;
      color: #e4e4e7;
      margin-bottom: 6px;
    }

    .price-change {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 0.8125rem;
      font-weight: 600;
    }

    .price-change.positive {
      background: rgba(52, 211, 153, 0.2);
      color: #34d399;
    }

    .price-change.negative {
      background: rgba(248, 113, 113, 0.2);
      color: #f87171;
    }

    .crypto-stats {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
      padding: 12px;
      background: rgba(24, 24, 38, 0.8);
      border-radius: 10px;
      border: 1px solid rgba(63, 63, 80, 0.3);
    }

    .stat {
      display: flex;
      flex-direction: column;
    }

    .stat-label {
      font-size: 0.7rem;
      color: #71717a;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 2px;
    }

    .stat-value {
      font-size: 0.9375rem;
      font-weight: 600;
      color: #d4d4d8;
    }

    .alert-section {
      border-top: 1px solid rgba(63, 63, 80, 0.5);
      padding-top: 14px;
    }

    .alert-label {
      display: block;
      font-size: 0.75rem;
      color: #71717a;
      margin-bottom: 8px;
    }

    .alert-input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #3f3f50;
      border-radius: 8px;
      font-size: 0.875rem;
      background: #252532;
      color: #e4e4e7;
    }

    .alert-input::placeholder {
      color: #71717a;
    }

    .alert-input:focus {
      outline: none;
      border-color: #22d3ee;
      box-shadow: 0 0 0 2px rgba(34, 211, 238, 0.2);
    }
  `]
})
export class CryptoCardComponent {
  @Input({ required: true }) crypto!: CryptoPrice;
  @Input() alertThreshold?: number;
  @Output() alertThresholdChange = new EventEmitter<{ cryptoId: string; threshold: number }>();

  get isAlertTriggered(): boolean {
    if (!this.alertThreshold) return false;
    return this.crypto.price >= this.alertThreshold;
  }

  onAlertChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const threshold = parseFloat(value);

    if (!isNaN(threshold) && threshold > 0) {
      this.alertThresholdChange.emit({
        cryptoId: this.crypto.id,
        threshold
      });
    }
  }
}
