import { Injectable } from '@angular/core';
import { Observable, interval } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { CryptoPrice } from '../models/crypto.model';

@Injectable({
  providedIn: 'root'
})
export class CoreService {
  private readonly cryptos: Array<Omit<CryptoPrice, 'price' | 'changePercent' | 'previousPrice'>> = [
    { id: '1', symbol: 'BTC', name: 'Bitcoin' },
    { id: '2', symbol: 'ETH', name: 'Ethereum' },
    { id: '3', symbol: 'SOL', name: 'Solana' },
    { id: '4', symbol: 'ADA', name: 'Cardano' },
    { id: '5', symbol: 'DOT', name: 'Polkadot' }
  ];

  private readonly basePrices: Record<string, number> = {
    '1': 45000,
    '2': 3000,
    '3': 100,
    '4': 0.5,
    '5': 7
  };

  private previousPrices: Record<string, number> = { ...this.basePrices };

  public pricesFeed$: Observable<CryptoPrice[]> = interval(200).pipe(
    map(() => this.generatePrices()),
    shareReplay(1)
  );

  private generatePrices(): CryptoPrice[] {
    return this.cryptos.map(crypto => {
      const basePrice = this.basePrices[crypto.id];
      const previousPrice = this.previousPrices[crypto.id];

      const randomChange = (Math.random() - 0.5) * 0.02;
      const newPrice = previousPrice * (1 + randomChange);

      const changePercent = ((newPrice - basePrice) / basePrice) * 100;

      this.previousPrices[crypto.id] = newPrice;

      return {
        ...crypto,
        price: newPrice,
        changePercent: changePercent,
        previousPrice: previousPrice
      };
    });
  }
}
