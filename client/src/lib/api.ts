// Typed API helpers — all calls go through Vite proxy at /api in dev,
// and through VITE_API_URL in prod (set on CF Pages).

const BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    let detail: unknown = null;
    try {
      detail = await res.json();
    } catch {
      // ignore
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown) {
    super(`API error ${status}`);
  }
}

// ─────────── Types ───────────
export type Role = "CUSTOMER" | "GARAGE_OWNER" | "ADMIN";

export type Me = { id: string; name: string; email: string; role: Role };

export type Service = {
  id: string;
  name: string;
  category: string;
  hasTypes: boolean;
};

export type Garage = {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  address: string;
  area: string;
  phone: string;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  rating: number;
  reviewCount: number;
  pickupRadiusKm: number | null;
  offersPickup: boolean;
  offersRentals: boolean;
  verified: boolean;
};

export type RentalCar = {
  id: string;
  garageId: string;
  make: string;
  model: string;
  year: number;
  dailyRateBhd: number;
  imageUrl: string | null;
  available: boolean;
};

export type RentalCarWithGarage = RentalCar & {
  garage: Pick<Garage, "id" | "name" | "area" | "phone" | "rating" | "reviewCount" | "imageUrl">;
};

export type GarageService = {
  id: string;
  garageId: string;
  serviceId: string;
  priceBhd: number;
  durationMinutes: number;
  active: boolean;
  service: Service;
};

export type WorkingHour = {
  id: string;
  garageId: string;
  dayOfWeek: number;
  openMin: number;
  closeMin: number;
};

export type Review = {
  id: string;
  garageId: string;
  bookingId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export type GarageDetail = Garage & {
  services: GarageService[];
  hours: WorkingHour[];
  reviews: Review[];
  rentals: RentalCar[];
};

export type Car = {
  id: string;
  ownerId: string;
  make: string;
  model: string;
  year: number;
  plate: string;
};

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PICKUP_SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type PickupType = "DRIVER" | "FLATBED";

export type Booking = {
  id: string;
  customerId: string;
  garageId: string;
  serviceId: string;
  carId: string | null;
  scheduledAt: string;
  status: BookingStatus;
  pickupRequested: boolean;
  pickupAddress: string | null;
  pickupType: PickupType | null;
  pickupLat: number | null;
  pickupLng: number | null;
  pickupPhone: string | null;
  pickupImage: string | null;
  paymentProof: string | null;
  priceBhd: number;
  notes: string | null;
  garage?: Garage;
  service?: Service;
  car?: Car | null;
  customer?: { name: string; email: string };
  review?: Review | null;
};

export type Slot = { start: string; durationMinutes: number };

// ─────────── Endpoints ───────────
export const api = {
  me: () => request<{ user: Me | null }>("/api/me"),
  services: () => request<{ services: Service[] }>("/api/services"),

  garages: {
    list: () => request<{ garages: Garage[] }>("/api/garages"),
    detail: (id: string) => request<{ garage: GarageDetail }>(`/api/garages/${id}`),
    mine: () => request<{ garage: GarageDetail | null }>("/api/garages/me"),
    create: (body: {
      name: string;
      address: string;
      area: string;
      phone: string;
      description?: string;
      offersPickup?: boolean;
      offersRentals?: boolean;
      pickupRadiusKm?: number;
    }) => request<{ garage: Garage }>("/api/garages", { method: "POST", body: JSON.stringify(body) }),
    update: (body: Partial<Garage>) =>
      request<{ garage: Garage }>("/api/garages/me", { method: "PUT", body: JSON.stringify(body) }),
    setHours: (hours: { dayOfWeek: number; openMin: number; closeMin: number }[]) =>
      request<{ hours: WorkingHour[] }>("/api/garages/me/hours", {
        method: "PUT",
        body: JSON.stringify({ hours }),
      }),
    addService: (body: { serviceId: string; priceBhd: number; durationMinutes: number }) =>
      request<{ garageService: GarageService }>("/api/garages/me/services", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    removeService: (serviceId: string) =>
      request<{ ok: true }>(`/api/garages/me/services/${serviceId}`, { method: "DELETE" }),
    availability: (id: string, date: string, serviceId: string) =>
      request<{ slots: Slot[]; durationMinutes?: number; priceBhd?: number; reason?: string }>(
        `/api/garages/${id}/availability?date=${date}&serviceId=${serviceId}`
      ),
  },

  cars: {
    list: () => request<{ cars: Car[] }>("/api/cars"),
    create: (body: { make: string; model: string; year: number; plate: string }) =>
      request<{ car: Car }>("/api/cars", { method: "POST", body: JSON.stringify(body) }),
    remove: (id: string) => request<{ ok: true }>(`/api/cars/${id}`, { method: "DELETE" }),
  },

  bookings: {
    create: (body: {
      garageId: string;
      serviceId: string;
      carId?: string | null;
      scheduledAt: string;
      pickupRequested?: boolean;
      pickupAddress?: string;
      pickupType?: PickupType;
      pickupLat?: number;
      pickupLng?: number;
      pickupPhone?: string;
      pickupImage?: string;
      notes?: string;
    }) => request<{ booking: Booking }>("/api/bookings", { method: "POST", body: JSON.stringify(body) }),
    mine: () => request<{ bookings: Booking[] }>("/api/bookings/me"),
    forGarage: () => request<{ bookings: Booking[] }>("/api/bookings/garage"),
    setStatus: (id: string, status: BookingStatus) =>
      request<{ booking: Booking }>(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    submitPaymentProof: (id: string, paymentProof: string) =>
      request<{ booking: Booking }>(`/api/bookings/${id}/payment-proof`, {
        method: "PATCH",
        body: JSON.stringify({ paymentProof }),
      }),
  },

  reviews: {
    create: (body: { bookingId: string; rating: number; comment?: string }) =>
      request<{ review: Review }>("/api/reviews", { method: "POST", body: JSON.stringify(body) }),
  },

  admin: {
    bookings: () => request<{ bookings: Booking[] }>("/api/admin/bookings"),
    stats: () =>
      request<{
        counts: { bookings: number; users: number; garages: number; rentals: number; services: number };
        byStatus: { status: BookingStatus; count: number }[];
      }>("/api/admin/stats"),
  },

  rentals: {
    list: () => request<{ rentals: RentalCarWithGarage[] }>("/api/rentals"),
    forGarage: (garageId: string) =>
      request<{ rentals: RentalCar[] }>(`/api/rentals/garage/${garageId}`),
    create: (body: { make: string; model: string; year: number; dailyRateBhd: number; imageUrl?: string }) =>
      request<{ rental: RentalCar }>("/api/rentals", { method: "POST", body: JSON.stringify(body) }),
    remove: (id: string) =>
      request<{ ok: true }>(`/api/rentals/${id}`, { method: "DELETE" }),
  },
};
