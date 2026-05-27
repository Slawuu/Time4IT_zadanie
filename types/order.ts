// types/order.ts

export type OrderStatus =
  | 'new'
  | 'processing'
  | 'awaiting_shipment'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface Order {
  id: string;
  externalId: string;
  source: 'woocommerce' | 'shopify' | 'allegro' | 'baselinker';
  status: OrderStatus;
  customer: {
    name: string;
    email: string;
  };
  shippingAddress: Address;
  items: OrderItem[];
  createdAt: string;
}

export interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  sku: string;
  name: string;
  quantity: number;
  price: number;
}

export interface LabelResponse {
  trackingNumber: string;
  labelUrl: string;
  carrier: string;
}
