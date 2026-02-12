interface WorkerCryptoData {
    id: string;
    priceHistory: number[];
  }
  
  interface WorkerResponse {
    id: string;
    movingAverage: number;
    volatility: number;
  }
  
  addEventListener('message', (event: MessageEvent<WorkerCryptoData[]>) => {
    const cryptoData = event.data;
    const results: WorkerResponse[] = [];
  
    for (const crypto of cryptoData) {
      const movingAverage = calculateMovingAverage(crypto.priceHistory);
      const volatility = calculateVolatility(crypto.priceHistory);
  
      results.push({
        id: crypto.id,
        movingAverage,
        volatility
      });
    }
  
    postMessage(results);
  });
  
  function calculateMovingAverage(prices: number[]): number {
    if (prices.length === 0) return 0;
    const sum = prices.reduce((acc, price) => acc + price, 0);
    return sum / prices.length;
  }
  
  function calculateVolatility(prices: number[]): number {
    if (prices.length < 2) return 0;
  
    const mean = calculateMovingAverage(prices);
    const squaredDiffs = prices.map(price => Math.pow(price - mean, 2));
    const variance = squaredDiffs.reduce((acc, diff) => acc + diff, 0) / prices.length;
  
    return Math.sqrt(variance);
  }
  