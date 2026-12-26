import type { Currency } from "@/modules/reference-data/types";

export type PurchaseOrderStatus = "DRAFT" | "SENT" | "CONFIRMED" | "IN_PRODUCTION" | "SHIPPED" | "RECEIVED" | "CANCELLED";

export interface PurchaseOrder {
  id: string;
  reference: string;
  supplier: { id: string; company_name: string };
  status: PurchaseOrderStatus;
  order_date: string;
  expected_delivery_date: string | null;
  actual_delivery_date: string | null;
  currency: Currency;
  total_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrderListFilters {
  page?: number;
  per_page?: number;
  supplier_id?: string;
  status?: PurchaseOrderStatus;
}

export interface PurchaseOrderFormValues {
  reference?: string;
  supplier_id: string;
  status?: PurchaseOrderStatus;
  order_date: string;
  expected_delivery_date?: string;
  actual_delivery_date?: string;
  currency_id: string;
  notes?: string;
}

export interface PurchaseOrderItem {
  id: string;
  product_variant: { id: string; sku: string; name: string; product_id: string };
  quantity: number;
  unit_price: number;
  notes: string | null;
}

export interface PurchaseOrderItemPayload {
  product_variant_id: string;
  quantity: number;
  unit_price: number;
  notes?: string;
}
