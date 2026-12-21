export interface SupplierMonthlyPoint {
  month: string;
  revenue: number;
  orders: number;
}

export interface SupplierOverviewStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  pendingDeliveries: number;
  monthly: SupplierMonthlyPoint[];
}
