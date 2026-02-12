import { Component, OnInit, OnDestroy, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { CoreService } from '../services/core.service';
import { CryptoPrice, PriceAlert, CryptoStats } from '../models/crypto.model';
import { CryptoListComponent } from './crypto-list.component';

@Component({
  selector: 'app-crypto-dashboard',
  standalone: true,
  imports: [CommonModule, CryptoListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>Crypto Price Tracker</h1>
          <p class="subtitle">Precios en tiempo real · Actualización cada 200 ms</p>
        </div>
        <div class="stats-banner">
          <div class="stat-item">
            <span class="stat-label">Activos</span>
            <span class="stat-value">{{ rawPrices().length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">En alza (&gt;5%)</span>
            <span class="stat-value highlight-gain">{{ topGainers().length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Alertas</span>
            <span class="stat-value">{{ alerts().length }}</span>
          </div>
        </div>
      </header>

      <nav class="filter-section">
        <span class="filter-label">Ver:</span>
        <button
          class="filter-button"
          [class.active]="currentFilter() === 'all'"
          (click)="setFilter('all')">
          Todos ({{ rawPrices().length }})
        </button>
        <button
          class="filter-button"
          [class.active]="currentFilter() === 'gainers'"
          (click)="setFilter('gainers')">
          Solo ganadores ({{ topGainers().length }})
        </button>
      </nav>

      <main class="list-wrapper">
        <app-crypto-list
          [cryptos]="filteredPrices()"
          [alerts]="alerts()"
          (alertThresholdChange)="updateAlert($event)">
        </app-crypto-list>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(180deg, #0d0d12 0%, #12121a 50%, #0f0f14 100%);
    }

    .dashboard-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 20px 24px 24px;
      background: rgba(26, 26, 42, 0.6);
      border-bottom: 1px solid rgba(63, 63, 80, 0.5);
    }

    .header-content h1 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      color: #f4f4f5;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 4px 0 0;
      font-size: 0.875rem;
      color: #71717a;
    }

    .stats-banner {
      display: flex;
      gap: 32px;
      padding: 12px 20px;
      background: rgba(24, 24, 38, 0.8);
      border-radius: 12px;
      border: 1px solid rgba(63, 63, 80, 0.4);
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-label {
      font-size: 0.7rem;
      color: #71717a;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 2px;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #e4e4e7;
    }

    .stat-value.highlight-gain {
      color: #34d399;
    }

    .filter-section {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      background: rgba(18, 18, 26, 0.5);
    }

    .filter-label {
      font-size: 0.8125rem;
      color: #a1a1aa;
    }

    .filter-button {
      padding: 10px 20px;
      border: 1px solid #3f3f50;
      background: #1e1e2a;
      color: #a1a1aa;
      border-radius: 10px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .filter-button:hover {
      background: #252532;
      color: #e4e4e7;
      border-color: #52525b;
    }

    .filter-button.active {
      background: #22d3ee;
      color: #0d0d12;
      border-color: #22d3ee;
    }

    .list-wrapper {
      padding: 0 24px 32px;
    }

    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        align-items: stretch;
      }

      .stats-banner {
        justify-content: space-around;
      }

      .filter-section {
        flex-wrap: wrap;
      }
    }
  `]
})
export class CryptoDashboardComponent implements OnInit, OnDestroy {
  private coreService = new CoreService();
  private subscription?: Subscription;
  private worker?: Worker;
  private priceHistoryMap = new Map<string, number[]>();
  private readonly HISTORY_SIZE = 20;

  rawPrices = signal<CryptoPrice[]>([]);
  currentFilter = signal<'all' | 'gainers'>('all');
  alerts = signal<PriceAlert[]>([]);

  topGainers = computed(() => {
    return this.rawPrices().filter(p => p.changePercent > 5);
  });

  filteredPrices = computed(() => {
    if (this.currentFilter() === 'gainers') {
      return this.topGainers();
    }
    return this.rawPrices();
  });

  ngOnInit(): void {
    this.initializeWorker();
    this.subscribeToFeed();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.worker?.terminate();
  }

  private initializeWorker(): void {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('../workers/crypto-stats.worker', import.meta.url), {
        type: 'module'
      });

      this.worker.onmessage = (event: MessageEvent<CryptoStats[]>) => {
        this.updateCryptosWithStats(event.data);
      };
    }
  }

  private subscribeToFeed(): void {
    this.subscription = this.coreService.pricesFeed$.subscribe(prices => {
      this.updatePriceHistory(prices);
      this.rawPrices.set(prices);
      this.sendDataToWorker();
    });
  }

  private updatePriceHistory(prices: CryptoPrice[]): void {
    prices.forEach(crypto => {
      if (!this.priceHistoryMap.has(crypto.id)) {
        this.priceHistoryMap.set(crypto.id, []);
      }

      const history = this.priceHistoryMap.get(crypto.id)!;
      history.push(crypto.price);

      if (history.length > this.HISTORY_SIZE) {
        history.shift();
      }
    });
  }

  private sendDataToWorker(): void {
    if (!this.worker) return;

    const workerData = Array.from(this.priceHistoryMap.entries()).map(([id, priceHistory]) => ({
      id,
      priceHistory
    }));

    this.worker.postMessage(workerData);
  }

  private updateCryptosWithStats(stats: CryptoStats[]): void {
    const currentPrices = this.rawPrices();
    const updatedPrices = currentPrices.map(crypto => {
      const stat = stats.find(s => s.id === crypto.id);
      if (stat) {
        return {
          ...crypto,
          movingAverage: stat.movingAverage,
          volatility: stat.volatility
        };
      }
      return crypto;
    });

    this.rawPrices.set(updatedPrices);
  }

  setFilter(filter: 'all' | 'gainers'): void {
    this.currentFilter.set(filter);
  }

  updateAlert(event: { cryptoId: string; threshold: number }): void {
    const currentAlerts = this.alerts();
    const existingIndex = currentAlerts.findIndex(a => a.cryptoId === event.cryptoId);

    if (existingIndex >= 0) {
      const updated = [...currentAlerts];
      updated[existingIndex] = { cryptoId: event.cryptoId, threshold: event.threshold };
      this.alerts.set(updated);
    } else {
      this.alerts.set([...currentAlerts, { cryptoId: event.cryptoId, threshold: event.threshold }]);
    }
  }
}
