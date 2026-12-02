export type UserRole = 'customer' | 'chef' | 'admin';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
}

export type FoodCategory =
  | 'Breakfast'
  | 'Meals'
  | 'Snacks'
  | 'Fast Food'
  | 'Beverages'
  | 'Desserts';

export interface MenuItem {
  itemId: string;
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  preparationTime: number; // in minutes
  isVeg: boolean;
  rating?: number;
  calories?: number;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type OrderStatus =
  | 'received'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface OrderItemRecord {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  preparationTime: number;
  isVeg: boolean;
}

export interface Order {
  orderId: string;
  tokenNumber: string; // e.g. "T101" or "A024"
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItemRecord[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  transactionReference: string;
  paymentMethod: string;
  orderStatus: OrderStatus;
  specialInstructions?: string;
  estimatedWaitMinutes: number;
  expectedReadyTime?: string;
  queuePosition?: number;
  createdAt: string;
  acceptedAt?: string | null;
  preparationStartedAt?: string | null;
  readyAt?: string | null;
  completedAt?: string | null;
}

export interface PaymentRecord {
  paymentId: string;
  orderId: string;
  amount: number;
  paymentGateway: 'razorpay_demo' | 'razorpay_live';
  gatewayReference: string;
  status: 'success' | 'failed';
  paymentMethod: string;
  createdAt: string;
}

export type NotificationType =
  | 'order_placed'
  | 'order_accepted'
  | 'order_preparing'
  | 'order_ready'
  | 'order_completed';

export interface InAppNotification {
  notificationId: string;
  userId: string;
  orderId: string;
  tokenNumber: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface QueueStatus {
  totalActiveOrders: number;
  currentTokenPreparing: string | null;
  currentTokensReady: string[];
  averageWaitTimeMinutes: number;
  kitchenStationsCount: number;
}
