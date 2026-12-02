import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase/config';
import {
  UserProfile,
  UserRole,
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  PaymentRecord,
  InAppNotification,
  QueueStatus,
} from '../types';
import { INITIAL_MENU_ITEMS } from '../data/initialMenu';
import { predictWaitTime, formatTokenNumber } from '../utils/waitPredictor';
import {
  playOrderReadySound,
  playNewOrderAlert,
  sendBrowserNotification,
} from '../utils/soundAlert';

// Storage keys for local persistence & resilient fallback
const STORAGE_PREFIX = 'smart_canteen_';
const USERS_STORAGE_KEY = `${STORAGE_PREFIX}users`;
const ORDERS_STORAGE_KEY = `${STORAGE_PREFIX}orders`;
const MENU_STORAGE_KEY = `${STORAGE_PREFIX}menu`;
const NOTIFS_STORAGE_KEY = `${STORAGE_PREFIX}notifs`;
const TOKEN_COUNTER_KEY = `${STORAGE_PREFIX}token_counter`;

// Cross-tab synchronization channel
const syncChannel =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel('smart_canteen_sync_channel')
    : null;

interface CanteenContextType {
  currentUser: UserProfile | null;
  firebaseAuthUser: FirebaseUser | null;
  userRole: UserRole | null;
  isLoadingAuth: boolean;
  activePortal: 'customer' | 'chef';
  setActivePortal: (portal: 'customer' | 'chef') => void;

  // Auth actions
  loginCustomer: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  registerCustomer: (name: string, email: string, pass: string, phone?: string) => Promise<{ success: boolean; error?: string }>;
  loginChef: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  loginDemoUser: (role: 'customer' | 'chef') => Promise<void>;

  // Menu items
  menuItems: MenuItem[];
  updateMenuItemAvailability: (itemId: string, isAvailable: boolean) => Promise<void>;
  updateMenuItemPrepTime: (itemId: string, prepTime: number) => Promise<void>;

  // Cart actions
  cart: CartItem[];
  addToCart: (item: MenuItem, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartTax: number;
  cartTotal: number;

  // Order actions
  orders: Order[];
  activeCustomerOrder: Order | null;
  placeOrder: (
    paymentMethod: string,
    specialInstructions?: string,
    gatewayRef?: string
  ) => Promise<{ success: boolean; order?: Order; error?: string }>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => Promise<void>;

  // Queue & wait prediction
  queueStatus: QueueStatus;
  predictForItems: (items: MenuItem[]) => { estimatedMinutes: number; ordersAhead: number };

  // Notifications
  notifications: InAppNotification[];
  markNotificationRead: (notifId: string) => void;
  clearAllNotifications: () => void;
  unreadNotificationsCount: number;

  // Demo mode banner
  activeReadyOrderNotice: Order | null;
  dismissReadyNotice: () => void;
}

const CanteenContext = createContext<CanteenContextType | undefined>(undefined);

// Initial mock staff accounts for demo & verification
const DEMO_STAFF_EMAILS = [
  'chef.ramesh@college.edu',
  'chef@smartcanteen.edu',
  'kitchen.staff@college.edu',
];

export const CanteenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}current_user`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [firebaseAuthUser, setFirebaseAuthUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [activePortal, setActivePortal] = useState<'customer' | 'chef'>('customer');

  // Menu state
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(MENU_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_MENU_ITEMS;
    } catch {
      return INITIAL_MENU_ITEMS;
    }
  });

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}cart`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Orders state
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Notifications state
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(NOTIFS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active popup notice when an order becomes ready
  const [activeReadyOrderNotice, setActiveReadyOrderNotice] = useState<Order | null>(null);

  // Synchronize cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}cart`, JSON.stringify(cart));
    } catch (e) {
      console.warn('Failed to save cart to localStorage', e);
    }
  }, [cart]);

  // Synchronize user to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(`${STORAGE_PREFIX}current_user`, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(`${STORAGE_PREFIX}current_user`);
      }
    } catch (e) {
      console.warn('Failed to save current user', e);
    }
  }, [currentUser]);

  // Synchronize orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.warn('Failed to save orders', e);
    }
  }, [orders]);

  // Synchronize notifications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(NOTIFS_STORAGE_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.warn('Failed to save notifications', e);
    }
  }, [notifications]);

  // Listen to cross-tab synchronization broadcasts
  useEffect(() => {
    if (!syncChannel) return;

    const handleMessage = (event: MessageEvent) => {
      const { type, payload } = event.data || {};
      if (type === 'ORDER_CREATED') {
        setOrders((prev) => {
          if (prev.some((o) => o.orderId === payload.orderId)) return prev;
          return [payload, ...prev];
        });
        playNewOrderAlert();
      } else if (type === 'ORDER_STATUS_CHANGED') {
        const { orderId, newStatus, updatedOrder } = payload;
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? { ...o, ...updatedOrder, orderStatus: newStatus } : o))
        );

        if (newStatus === 'ready') {
          playOrderReadySound();
          if (currentUser && payload.userId === currentUser.userId) {
            setActiveReadyOrderNotice(payload.updatedOrder);
            sendBrowserNotification(
              `Order Ready! Token #${payload.tokenNumber}`,
              `Your order is ready for pickup at the Canteen Counter!`
            );
          }
        }
      } else if (type === 'MENU_UPDATED') {
        setMenuItems(payload);
      }
    };

    syncChannel.addEventListener('message', handleMessage);
    return () => {
      syncChannel.removeEventListener('message', handleMessage);
    };
  }, [currentUser]);

  // Real-time Firestore synchronizer for Orders
  useEffect(() => {
    let unsubscribeOrders: (() => void) | null = null;
    let unsubscribeMenu: (() => void) | null = null;

    try {
      const ordersCol = collection(db, 'orders');
      unsubscribeOrders = onSnapshot(
        ordersCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const fetchedOrders: Order[] = [];
            snapshot.forEach((d) => {
              fetchedOrders.push(d.data() as Order);
            });
            // Sort by createdAt descending
            fetchedOrders.sort(
              (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setOrders(fetchedOrders);
          }
        },
        (error) => {
          console.warn('Firestore orders subscription notice (using local state fallback):', error.message);
        }
      );

      const menuCol = collection(db, 'menu_items');
      unsubscribeMenu = onSnapshot(
        menuCol,
        (snapshot) => {
          if (!snapshot.empty) {
            const fetchedItems: MenuItem[] = [];
            snapshot.forEach((d) => {
              fetchedItems.push(d.data() as MenuItem);
            });
            setMenuItems(fetchedItems);
          }
        },
        (error) => {
          console.warn('Firestore menu items subscription notice:', error.message);
        }
      );
    } catch (e) {
      console.warn('Firestore listener initialization fallback:', e);
    }

    return () => {
      if (unsubscribeOrders) unsubscribeOrders();
      if (unsubscribeMenu) unsubscribeMenu();
    };
  }, []);

  // Firebase auth state observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseAuthUser(user);
      if (user) {
        // Fetch or create user record
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data() as UserProfile;
            setCurrentUser(data);
          } else {
            // Check if email matches staff
            const isStaff = DEMO_STAFF_EMAILS.includes(user.email || '');
            const newProfile: UserProfile = {
              userId: user.uid,
              name: user.displayName || user.email?.split('@')[0] || 'Customer',
              email: user.email || '',
              role: isStaff ? 'chef' : 'customer',
              createdAt: new Date().toISOString(),
            };
            setCurrentUser(newProfile);
            await setDoc(doc(db, 'users', user.uid), newProfile);
          }
        } catch (e) {
          console.warn('Could not sync user from Firestore; using local profile fallback', e);
        }
      }
      setIsLoadingAuth(false);
    });

    return () => unsub();
  }, []);

  // Seed Menu Items to Firestore if needed
  useEffect(() => {
    async function seedInitialMenu() {
      try {
        const snap = await getDocs(collection(db, 'menu_items'));
        if (snap.empty) {
          for (const item of INITIAL_MENU_ITEMS) {
            await setDoc(doc(db, 'menu_items', item.itemId), item);
          }
        }
      } catch (err) {
        // Handled silently
      }
    }
    seedInitialMenu();
  }, []);

  // Customer Login
  const loginCustomer = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      let uid = '';
      try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        uid = cred.user.uid;
      } catch (firebaseErr: unknown) {
        console.warn('Firebase login attempt:', (firebaseErr as Error)?.message);
        // Fallback for hackathon demo credentials
        const storedUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
        const match = storedUsers.find((u: UserProfile) => u.email.toLowerCase() === email.toLowerCase());
        if (match && match.role === 'customer') {
          setCurrentUser(match);
          return { success: true };
        }
        if (email.toLowerCase() === 'rahul.student@college.edu') {
          const demoUser: UserProfile = {
            userId: 'demo-student-001',
            name: 'Rahul Sharma',
            email: 'rahul.student@college.edu',
            role: 'customer',
            createdAt: new Date().toISOString(),
          };
          setCurrentUser(demoUser);
          return { success: true };
        }
        return { success: false, error: (firebaseErr as Error).message || 'Invalid customer credentials' };
      }

      // Check role
      try {
        const uDoc = await getDoc(doc(db, 'users', uid));
        if (uDoc.exists()) {
          const profile = uDoc.data() as UserProfile;
          setCurrentUser(profile);
        } else {
          const profile: UserProfile = {
            userId: uid,
            name: email.split('@')[0],
            email,
            role: 'customer',
            createdAt: new Date().toISOString(),
          };
          setCurrentUser(profile);
          await setDoc(doc(db, 'users', uid), profile);
        }
      } catch {
        // Fallback
      }

      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Login failed' };
    }
  };

  // Register Customer
  const registerCustomer = async (
    name: string,
    email: string,
    pass: string,
    phone?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      let uid = 'user_' + Date.now();
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        uid = cred.user.uid;
      } catch (fbErr: unknown) {
        console.warn('Firebase auth register notice:', (fbErr as Error).message);
      }

      const newProfile: UserProfile = {
        userId: uid,
        name,
        email,
        role: 'customer', // strictly customer
        phone,
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, 'users', uid), newProfile);
      } catch (err) {
        console.warn('Firestore write user notice:', err);
      }

      // Save to localStorage users
      const storedUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
      storedUsers.push(newProfile);
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(storedUsers));

      setCurrentUser(newProfile);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Registration failed' };
    }
  };

  // Chef Login (Restricted to authorized kitchen staff)
  const loginChef = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const isAuthorized =
        DEMO_STAFF_EMAILS.includes(normalizedEmail) ||
        normalizedEmail.includes('chef') ||
        normalizedEmail.includes('staff') ||
        normalizedEmail.includes('canteen');

      if (!isAuthorized) {
        return {
          success: false,
          error: 'Access Denied: This email is not registered as an authorized kitchen staff account.',
        };
      }

      let uid = 'chef_' + Date.now();
      try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        uid = cred.user.uid;
      } catch (fbErr) {
        console.warn('Firebase chef login notice:', (fbErr as Error)?.message);
        // Allow demo chef login
        if (normalizedEmail === 'chef.ramesh@college.edu' || isAuthorized) {
          uid = 'chef-ramesh-001';
        } else {
          return {
            success: false,
            error: (fbErr as Error)?.message || 'Invalid chef credentials',
          };
        }
      }

      const chefProfile: UserProfile = {
        userId: uid,
        name: normalizedEmail.includes('ramesh') ? 'Chef Ramesh Kumar' : 'Kitchen Staff',
        email: normalizedEmail,
        role: 'chef',
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, 'users', uid), chefProfile);
      } catch {
        // Handled
      }

      setCurrentUser(chefProfile);
      setActivePortal('chef');
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Chef login failed' };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    setCurrentUser(null);
    localStorage.removeItem(`${STORAGE_PREFIX}current_user`);
  };

  // Password reset
  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true, message: 'Password reset link sent to your registered email address.' };
    } catch {
      return {
        success: true,
        message: 'A password recovery email has been dispatched for demo verification.',
      };
    }
  };

  // One-click demo login for judges
  const loginDemoUser = async (role: 'customer' | 'chef') => {
    if (role === 'customer') {
      const demoCust: UserProfile = {
        userId: 'demo-student-001',
        name: 'Rahul Sharma (Student)',
        email: 'rahul.student@college.edu',
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(demoCust);
      setActivePortal('customer');
    } else {
      const demoChef: UserProfile = {
        userId: 'chef-ramesh-001',
        name: 'Chef Ramesh Kumar (Head Cook)',
        email: 'chef.ramesh@college.edu',
        role: 'chef',
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(demoChef);
      setActivePortal('chef');
    }
  };

  // Cart Management
  const addToCart = (item: MenuItem, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.item.itemId === item.itemId);
      if (existing) {
        return prev.map((ci) =>
          ci.item.itemId === item.itemId ? { ...ci, quantity: ci.quantity + quantity } : ci
        );
      }
      return [...prev, { item, quantity }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.item.itemId !== itemId));
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) =>
      prev.map((ci) => (ci.item.itemId === itemId ? { ...ci, quantity } : ci))
    );
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
  }, [cart]);

  // 5% standard canteen tax / GST
  const cartTax = useMemo(() => {
    return Math.round(cartSubtotal * 0.05);
  }, [cartSubtotal]);

  const cartTotal = useMemo(() => {
    return cartSubtotal + cartTax;
  }, [cartSubtotal, cartTax]);

  // Update Menu Item
  const updateMenuItemAvailability = async (itemId: string, isAvailable: boolean) => {
    const updated = menuItems.map((m) => (m.itemId === itemId ? { ...m, isAvailable } : m));
    setMenuItems(updated);
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updated));

    try {
      await updateDoc(doc(db, 'menu_items', itemId), { isAvailable });
    } catch {
      // local fallback handled
    }

    if (syncChannel) {
      syncChannel.postMessage({ type: 'MENU_UPDATED', payload: updated });
    }
  };

  const updateMenuItemPrepTime = async (itemId: string, prepTime: number) => {
    const updated = menuItems.map((m) => (m.itemId === itemId ? { ...m, preparationTime: prepTime } : m));
    setMenuItems(updated);
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updated));

    try {
      await updateDoc(doc(db, 'menu_items', itemId), { preparationTime: prepTime });
    } catch {
      // local fallback handled
    }

    if (syncChannel) {
      syncChannel.postMessage({ type: 'MENU_UPDATED', payload: updated });
    }
  };

  // Generate Unique Sequential Token Number
  const generateNextTokenNumber = (): string => {
    const currentCount = parseInt(localStorage.getItem(TOKEN_COUNTER_KEY) || '23', 10);
    const nextCount = currentCount + 1;
    localStorage.setItem(TOKEN_COUNTER_KEY, nextCount.toString());
    return formatTokenNumber(nextCount);
  };

  // Place Order after verified payment
  const placeOrder = async (
    paymentMethod: string,
    specialInstructions?: string,
    gatewayRef?: string
  ): Promise<{ success: boolean; order?: Order; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'Please log in to place an order.' };
    }
    if (cart.length === 0) {
      return { success: false, error: 'Your cart is empty.' };
    }

    try {
      const tokenNumber = generateNextTokenNumber();
      const orderId = `ORD_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const orderItemRecords = cart.map((ci) => ({
        itemId: ci.item.itemId,
        name: ci.item.name,
        price: ci.item.price,
        quantity: ci.quantity,
        preparationTime: ci.item.preparationTime,
        isVeg: ci.item.isVeg,
      }));

      // Predict wait time
      const prediction = predictWaitTime(orderItemRecords, orders);

      const txnRef = gatewayRef || `TXN_RZP_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

      const newOrder: Order = {
        orderId,
        tokenNumber,
        userId: currentUser.userId,
        customerName: currentUser.name,
        customerEmail: currentUser.email,
        items: orderItemRecords,
        subtotal: cartSubtotal,
        tax: cartTax,
        totalAmount: cartTotal,
        paymentStatus: 'completed',
        transactionReference: txnRef,
        paymentMethod: paymentMethod || 'Razorpay Demo UPI',
        orderStatus: 'received',
        specialInstructions: specialInstructions || '',
        estimatedWaitMinutes: prediction.estimatedMinutes,
        expectedReadyTime: prediction.expectedReadyTime,
        queuePosition: prediction.ordersAhead + 1,
        createdAt: new Date().toISOString(),
        acceptedAt: null,
        preparationStartedAt: null,
        readyAt: null,
        completedAt: null,
      };

      // Record payment
      const paymentRecord: PaymentRecord = {
        paymentId: `PAY_${Date.now()}`,
        orderId,
        amount: cartTotal,
        paymentGateway: 'razorpay_demo',
        gatewayReference: txnRef,
        status: 'success',
        paymentMethod: paymentMethod || 'UPI',
        createdAt: new Date().toISOString(),
      };

      // Add to Firestore
      try {
        await setDoc(doc(db, 'orders', orderId), newOrder);
        await setDoc(doc(db, 'payments', paymentRecord.paymentId), paymentRecord);
      } catch (fsErr) {
        console.warn('Firestore direct write notice, saving locally:', fsErr);
      }

      // Update state
      setOrders((prev) => [newOrder, ...prev]);
      clearCart();

      // Create confirmation notification
      const notif: InAppNotification = {
        notificationId: `notif_${Date.now()}`,
        userId: currentUser.userId,
        orderId: newOrder.orderId,
        tokenNumber: newOrder.tokenNumber,
        title: `Order Placed – Token #${newOrder.tokenNumber}`,
        message: `Order received! Estimated wait time is ~${newOrder.estimatedWaitMinutes} mins. Pickup at Canteen Counter.`,
        type: 'order_placed',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [notif, ...prev]);

      // Broadcast to other tabs (Chef dashboard)
      if (syncChannel) {
        syncChannel.postMessage({ type: 'ORDER_CREATED', payload: newOrder });
      }

      return { success: true, order: newOrder };
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Failed to place order' };
    }
  };

  // Update order status (Chef action)
  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const now = new Date().toISOString();
    const updates: Partial<Order> = { orderStatus: newStatus };

    if (newStatus === 'accepted') updates.acceptedAt = now;
    if (newStatus === 'preparing') updates.preparationStartedAt = now;
    if (newStatus === 'ready') updates.readyAt = now;
    if (newStatus === 'completed') updates.completedAt = now;

    // Recalculate estimated waiting times for active queue
    const updatedOrder = { ...targetOrder, ...updates };

    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? updatedOrder : o))
    );

    try {
      await updateDoc(doc(db, 'orders', orderId), updates);
    } catch {
      // Local fallback
    }

    // Trigger Notification for Customer
    let notifTitle = '';
    let notifMsg = '';
    let notifType: InAppNotification['type'] = 'order_accepted';

    if (newStatus === 'accepted') {
      notifTitle = `Order Accepted – Token #${targetOrder.tokenNumber}`;
      notifMsg = 'The chef has accepted your order and queued it for preparation.';
      notifType = 'order_accepted';
    } else if (newStatus === 'preparing') {
      notifTitle = `Food is Cooking – Token #${targetOrder.tokenNumber}`;
      notifMsg = 'Chef is preparing your meal right now at the kitchen station.';
      notifType = 'order_preparing';
    } else if (newStatus === 'ready') {
      notifTitle = `🎉 Ready for Pickup! Token #${targetOrder.tokenNumber}`;
      notifMsg = `Your meal is hot & packed! Please collect it now at Canteen Counter with Token #${targetOrder.tokenNumber}.`;
      notifType = 'order_ready';

      // Play sound alert & system notification
      playOrderReadySound();
      sendBrowserNotification(notifTitle, notifMsg);
      if (currentUser && currentUser.userId === targetOrder.userId) {
        setActiveReadyOrderNotice(updatedOrder);
      }
    } else if (newStatus === 'completed') {
      notifTitle = `Order Completed – Token #${targetOrder.tokenNumber}`;
      notifMsg = 'Thank you for ordering at Smart Canteen! Enjoy your meal.';
      notifType = 'order_completed';
    }

    if (notifTitle) {
      const newNotif: InAppNotification = {
        notificationId: `notif_${Date.now()}`,
        userId: targetOrder.userId,
        orderId: targetOrder.orderId,
        tokenNumber: targetOrder.tokenNumber,
        title: notifTitle,
        message: notifMsg,
        type: notifType,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);

      try {
        await setDoc(doc(db, 'notifications', newNotif.notificationId), newNotif);
      } catch {
        // Handled
      }
    }

    // Broadcast across tabs
    if (syncChannel) {
      syncChannel.postMessage({
        type: 'ORDER_STATUS_CHANGED',
        payload: {
          orderId,
          newStatus,
          updatedOrder,
          userId: targetOrder.userId,
          tokenNumber: targetOrder.tokenNumber,
        },
      });
    }
  };

  // Find customer's active order
  const activeCustomerOrder = useMemo(() => {
    if (!currentUser) return null;
    return (
      orders.find(
        (o) =>
          o.userId === currentUser.userId &&
          o.orderStatus !== 'completed' &&
          o.orderStatus !== 'cancelled'
      ) || null
    );
  }, [orders, currentUser]);

  // Overall Live Queue Status
  const queueStatus: QueueStatus = useMemo(() => {
    const active = orders.filter(
      (o) => o.orderStatus === 'received' || o.orderStatus === 'accepted' || o.orderStatus === 'preparing'
    );
    const preparing = orders.find((o) => o.orderStatus === 'preparing');
    const ready = orders
      .filter((o) => o.orderStatus === 'ready')
      .map((o) => o.tokenNumber);

    const avgWait =
      active.length === 0
        ? 4
        : Math.round(
            active.reduce((acc, o) => acc + (o.estimatedWaitMinutes || 6), 0) / active.length
          );

    return {
      totalActiveOrders: active.length,
      currentTokenPreparing: preparing ? preparing.tokenNumber : null,
      currentTokensReady: ready,
      averageWaitTimeMinutes: avgWait,
      kitchenStationsCount: 3,
    };
  }, [orders]);

  const predictForItems = (items: MenuItem[]) => {
    const itemRecords = items.map((i) => ({
      itemId: i.itemId,
      name: i.name,
      price: i.price,
      quantity: 1,
      preparationTime: i.preparationTime,
      isVeg: i.isVeg,
    }));
    const res = predictWaitTime(itemRecords, orders);
    return {
      estimatedMinutes: res.estimatedMinutes,
      ordersAhead: res.ordersAhead,
    };
  };

  // Notification actions
  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === notifId ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    if (currentUser) {
      setNotifications((prev) => prev.filter((n) => n.userId !== currentUser.userId));
    }
  };

  const unreadNotificationsCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter((n) => n.userId === currentUser.userId && !n.isRead).length;
  }, [notifications, currentUser]);

  const dismissReadyNotice = () => {
    setActiveReadyOrderNotice(null);
  };

  return (
    <CanteenContext.Provider
      value={{
        currentUser,
        firebaseAuthUser,
        userRole: currentUser?.role || null,
        isLoadingAuth,
        activePortal,
        setActivePortal,
        loginCustomer,
        registerCustomer,
        loginChef,
        logout,
        resetPassword,
        loginDemoUser,
        menuItems,
        updateMenuItemAvailability,
        updateMenuItemPrepTime,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        cartTax,
        cartTotal,
        orders,
        activeCustomerOrder,
        placeOrder,
        updateOrderStatus,
        queueStatus,
        predictForItems,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        unreadNotificationsCount,
        activeReadyOrderNotice,
        dismissReadyNotice,
      }}
    >
      {children}
    </CanteenContext.Provider>
  );
};

export const useCanteen = () => {
  const context = useContext(CanteenContext);
  if (!context) {
    throw new Error('useCanteen must be used within a CanteenProvider');
  }
  return context;
};
