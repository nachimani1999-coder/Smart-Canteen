import { Order, OrderItemRecord } from '../types';

/**
 * Smart Wait-Time Predictor
 * Computes live preparation & queue duration based on:
 * - Active orders ahead in the queue
 * - Individual prep times of items
 * - Kitchen parallel prep stations (configured to 3 stations: Hot Tiffins, Main Wok/Meals, Beverages/Quick snacks)
 * - Historical adjustments
 */

const DEFAULT_KITCHEN_STATIONS = 3;

export interface PredictionResult {
  estimatedMinutes: number;
  expectedReadyTime: string;
  ordersAhead: number;
  confidenceScore: number; // e.g. 92%
  breakdown: {
    basePrepTimeMinutes: number;
    queueDelayMinutes: number;
    activeStations: number;
  };
}

export function calculateOrderPrepTime(items: OrderItemRecord[]): number {
  if (!items || items.length === 0) return 3;
  // In a professional kitchen, items cook concurrently or with slight staggered delay
  const maxItemPrepTime = Math.max(...items.map((it) => it.preparationTime || 4));
  // Additional minor overhead for multiple different items
  const quantityOverhead = Math.min(6, (items.reduce((acc, it) => acc + it.quantity, 0) - 1) * 1);
  return Math.max(3, maxItemPrepTime + quantityOverhead);
}

export function predictWaitTime(
  currentOrderItems: OrderItemRecord[],
  activeQueueOrders: Order[],
  targetOrderId?: string,
  stationsCount: number = DEFAULT_KITCHEN_STATIONS
): PredictionResult {
  // Filter active orders that are in 'received', 'accepted', 'preparing'
  const activeOrders = activeQueueOrders.filter(
    (o) => o.orderStatus === 'received' || o.orderStatus === 'accepted' || o.orderStatus === 'preparing'
  );

  let ordersAhead = 0;
  let queuePrepWorkloadMinutes = 0;

  if (targetOrderId) {
    const targetIdx = activeOrders.findIndex((o) => o.orderId === targetOrderId);
    if (targetIdx !== -1) {
      ordersAhead = targetIdx;
      // sum prep workload of orders ahead
      const ordersAheadSlice = activeOrders.slice(0, targetIdx);
      queuePrepWorkloadMinutes = ordersAheadSlice.reduce((sum, ord) => {
        return sum + calculateOrderPrepTime(ord.items);
      }, 0);
    } else {
      ordersAhead = activeOrders.length;
      queuePrepWorkloadMinutes = activeOrders.reduce((sum, ord) => {
        return sum + calculateOrderPrepTime(ord.items);
      }, 0);
    }
  } else {
    // For a prospective new order being placed
    ordersAhead = activeOrders.length;
    queuePrepWorkloadMinutes = activeOrders.reduce((sum, ord) => {
      return sum + calculateOrderPrepTime(ord.items);
    }, 0);
  }

  const basePrepTimeMinutes = calculateOrderPrepTime(currentOrderItems);

  // Parallel processing capacity across kitchen stations
  const parallelCapacity = Math.max(1, stationsCount);
  const queueDelayMinutes = Math.round(queuePrepWorkloadMinutes / parallelCapacity);

  // Total estimated wait minutes
  const totalMinutes = Math.max(3, Math.round(basePrepTimeMinutes + queueDelayMinutes));

  // Compute expected ready timestamp
  const expectedDate = new Date(Date.now() + totalMinutes * 60 * 1000);
  const expectedReadyTime = expectedDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Confidence calculation (higher when fewer orders or moderate queue)
  const confidenceScore = Math.max(78, Math.min(98, 98 - ordersAhead * 2));

  return {
    estimatedMinutes: totalMinutes,
    expectedReadyTime,
    ordersAhead,
    confidenceScore,
    breakdown: {
      basePrepTimeMinutes,
      queueDelayMinutes,
      activeStations: parallelCapacity,
    },
  };
}

/**
 * Format token number sequentially (e.g., A001 - A099, B001 - B099)
 */
export function formatTokenNumber(num: number): string {
  const prefix = String.fromCharCode(65 + Math.floor((num - 1) / 100) % 26); // A, B, C...
  const seq = ((num - 1) % 100) + 1;
  return `${prefix}${seq.toString().padStart(3, '0')}`;
}
