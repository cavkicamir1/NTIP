// Oblici odgovora Laravel API-ja (Resources). Pojedinačni resurs i liste dolaze u `data`.

export type Category = {
  id: number;
  name: string;
  slug: string;
  products_count?: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  price: number;
  stock: number;
  image: string | null;
  /** Pun URL slike (Laravel asset()) ili null ako slike nema. */
  image_url: string | null;
  is_active: boolean;
  category?: { id: number; name: string };
};

export type CartItem = {
  id: number;
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  stock: number;
};

export type Cart = {
  id: number;
  items: CartItem[];
  items_count: number;
  total: number;
};

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export type OrderItem = {
  product_id: number;
  name: string | null;
  quantity: number;
  price: number;
  subtotal: number;
};

export type OrderShipping = {
  name: string | null;
  phone: string | null;
  address: string;
  city: string | null;
  postal_code: string | null;
};

export type Order = {
  id: number;
  status: OrderStatus;
  total: number;
  shipping_address: string;
  /** Podaci primaoca; kod starijih narudžbi sve osim adrese može biti null. */
  shipping: OrderShipping;
  created_at: string;
  items?: OrderItem[];
};

/** Jedan resurs: { data: T } */
export type Single<T> = { data: T };

/** Paginirana lista (Laravel paginate + Resource::collection). */
export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

/** Narudžba u admin listi: Laravel za admina dodaje i kupca. */
export type AdminOrder = Order & {
  user?: { id: number; name: string; email: string };
};

export type News = {
  id: number;
  title: string;
  content: string;
  published_at: string | null;
  author?: { id: number; name: string };
  created_at: string;
};

// GET /weather (nije umotano u `data`)
export type Weather = {
  current: {
    temperature: number;
    precipitation: number;
    wind_speed: number;
    weather_code: number;
  };
  daily: {
    date: string;
    temp_max: number;
    temp_min: number;
    precipitation: number;
    weather_code: number;
  }[];
  outdoor_training: {
    recommended: boolean;
    message: string;
  };
};

// GET /admin/statistics (nije umotano u `data`)
export type Statistics = {
  summary: {
    revenue: number;
    orders_count: number;
    users_count: number;
    products_count: number;
    low_stock_count: number;
  };
  sales_by_month: { month: string; orders: number; revenue: number }[];
  top_products: { id: number; name: string; total_quantity: number; revenue: number }[];
  orders_by_status: Record<OrderStatus, number>;
};
