export interface OrderLine {
  itemId: string;
  source: "product" | "listing";
  title: string;
  image?: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemsCount: number;
  items: OrderLine[];
  totalAmount: number;
  paymentStatus: "Paid" | "Pending" | "Failed" | "Refunded";
  fulfillmentStatus: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  shippingOption: string;
  shippingAddress: string;
  orderDate: string;
}
