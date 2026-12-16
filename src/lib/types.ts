export type Role = "customer" | "owner" | "admin";
export type PlaceKind = "restaurant" | "cafe";
export type PlaceStatus = "pending" | "approved" | "rejected" | "suspended";
export type OrderStatus =
  | "new"
  | "accepted"
  | "preparing"
  | "on_the_way"
  | "completed"
  | "cancelled";
export type Fulfillment = "pickup" | "delivery";
export type PaymentMethod = "cash" | "transfer";
export type ReviewStatus = "published" | "hidden";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
}

export interface StateRow {
  id: number;
  name_ar: string;
  sort_order: number;
}

export interface LocalityRow {
  id: number;
  state_id: number;
  name_ar: string;
}

export interface CategoryRow {
  id: number;
  slug: string;
  name_ar: string;
  emoji: string;
  kind: "restaurant" | "cafe" | "both";
  description: string | null;
  sort_order: number;
  is_active: number;
}

export interface PlaceCardData {
  id: number;
  slug: string;
  name: string;
  kind: PlaceKind;
  description: string;
  address: string;
  cover_url: string | null;
  logo_url: string | null;
  price_level: number;
  status: PlaceStatus;
  is_featured: number;
  is_verified: number;
  is_temporarily_closed: number;
  delivery_available: number;
  pickup_available: number;
  avg_rating: number;
  reviews_count: number;
  views_count: number;
  created_at: string;
  category_id: number;
  category_slug: string;
  category_name: string;
  category_emoji: string;
  state_id: number;
  state_name: string;
  locality_id: number | null;
  locality_name: string | null;
  open_now: boolean;
  hours_today: string | null;
  features: string[];
}

export interface PlaceHour {
  day: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: number;
}

export interface PlaceDetails extends PlaceCardData {
  owner_id: number | null;
  owner_name?: string | null;
  owner_email?: string | null;
  locality_id: number | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  facebook: string | null;
  delivery_fee: number;
  rejection_reason: string | null;
  updated_at: string;
  hours: PlaceHour[];
  media: { id: number; url: string; caption: string | null }[];
}

export interface MenuOption {
  id: number;
  name: string;
  price_delta: number;
}

export interface MenuItemData {
  id: number;
  place_id: number;
  section_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: number;
  is_featured: number;
  sort_order: number;
  options: MenuOption[];
}

export interface MenuSectionData {
  id: number;
  name: string;
  sort_order: number;
  items: MenuItemData[];
}

export interface OfferRow {
  id: number;
  place_id: number;
  title: string;
  description: string | null;
  discount_percent: number;
  code: string | null;
  is_active: number;
  created_at: string;
}

export interface ReviewRow {
  id: number;
  place_id: number;
  user_id: number;
  rating: number;
  comment: string;
  status: ReviewStatus;
  owner_reply: string | null;
  owner_reply_at: string | null;
  created_at: string;
  updated_at: string;
  author_name: string;
  place_name?: string;
  place_slug?: string;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  item_id: number | null;
  name: string;
  unit_price: number;
  options_json: string;
  notes: string | null;
  qty: number;
  line_total: number;
}

export interface OrderRow {
  id: number;
  order_number: string;
  user_id: number | null;
  place_id: number;
  customer_name: string;
  customer_phone: string;
  fulfillment: Fulfillment;
  state_id: number | null;
  locality_id: number | null;
  address: string | null;
  notes: string | null;
  payment_method: PaymentMethod;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  place_name?: string;
  place_slug?: string;
  place_owner_id?: number | null;
  state_name?: string | null;
  locality_name?: string | null;
}

export interface OrderDetails extends OrderRow {
  items: OrderItemRow[];
  history: { id: number; status: OrderStatus; note: string | null; created_at: string }[];
}

export interface CartSelectedOption {
  id: number;
  name: string;
  price_delta: number;
}

export interface CartItem {
  key: string;
  itemId: number;
  name: string;
  basePrice: number;
  unitPrice: number;
  qty: number;
  options: CartSelectedOption[];
  notes: string;
  imageUrl: string | null;
}

export interface CartState {
  placeId: number;
  placeSlug: string;
  placeName: string;
  deliveryAvailable: boolean;
  deliveryFee: number;
  items: CartItem[];
}

export interface HoursRow {
  place_id: number;
  day: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: number;
}
