export interface ActionState {
  ok?: boolean;
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
  orderNumber?: string;
}

export const initialActionState: ActionState = {};

export interface CheckoutItemPayload {
  itemId: number;
  qty: number;
  optionIds: number[];
  notes?: string;
}

export interface CheckoutPayload {
  placeId: number;
  items: CheckoutItemPayload[];
  customerName: string;
  customerPhone: string;
  fulfillment: "pickup" | "delivery";
  stateId?: number | null;
  localityId?: number | null;
  address?: string;
  notes?: string;
  paymentMethod: "cash" | "transfer";
}
