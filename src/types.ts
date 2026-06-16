export type PricingType = 'per_kg' | 'per_item';

export type ServiceCategory = 'wash_fold' | 'dry_clean' | 'heavy_items' | 'special_care';

export interface LaundryService {
  id: string;
  name: string;
  category: ServiceCategory;
  pricingType: PricingType;
  unitPrice: number;
  unitName: string;
  description: string;
  iconName: string;
  durationDays: number;
  featured?: boolean;
}

export interface CartItem {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  pricingType: PricingType;
  unitName: string;
}

export type OrderStatus =
  | 'pending'         // Chờ nhận hàng
  | 'sorting'         // Đang phân loại
  | 'washing'         // Đang giặt sấy
  | 'ironing'         // Đang là ủi & đóng gói
  | 'delivering'      // Đang giao hàng
  | 'completed'       // Đã hoàn thành
  | 'cancelled';      // Đã hủy

export interface LaundryOrder {
  id: string;
  userId?: string;
  customerName: string;
  phoneNumber: string;
  address: string;
  district: string;
  items: CartItem[];
  pickupDate: string;
  pickupTime: string;
  deliveryDate: string;
  deliveryTime: string;
  notes: string;
  promoCode?: string;
  discountAmount: number;
  subtotal: number;
  deliveryFee: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface PromoCode {
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSubtotal?: number;
}
