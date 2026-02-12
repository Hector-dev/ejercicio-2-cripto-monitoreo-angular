export interface CryptoPrice {
    id: string;
    symbol: string;
    name: string;
    price: number;
    changePercent: number;
    previousPrice?: number;
    movingAverage?: number;
    volatility?: number;
  }
  
  export interface CryptoStats {
    id: string;
    movingAverage: number;
    volatility: number;
  }
  
  export interface PriceAlert {
    cryptoId: string;
    threshold: number;
  }
  