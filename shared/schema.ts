import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logo: text("logo"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cities = pgTable("cities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  country: text("country").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  departureCities: text("departure_cities").array().notNull(),
  arrivalCity: text("arrival_city").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trips = pgTable("trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull(),
  routeId: varchar("route_id").notNull(),
  departureCity: text("departure_city").notNull(),
  arrivalCity: text("arrival_city").notNull(),
  departureDateTime: timestamp("departure_date_time").notNull(),
  arrivalDateTime: timestamp("arrival_date_time").notNull(),
  priceYER: decimal("price_yer", { precision: 10, scale: 2 }).notNull(),
  priceSAR: decimal("price_sar", { precision: 10, scale: 2 }).notNull(),
  totalSeats: integer("total_seats").notNull().default(40),
  busLayout: jsonb("bus_layout").notNull(), // Seat configuration
  status: text("status").notNull().default("available"), // available, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  passengerDetails: jsonb("passenger_details").notNull(), // Array of passenger info
  selectedSeats: text("selected_seats").array().notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull(), // SAR or YER
  paymentMethod: text("payment_method").notNull(),
  status: text("status").notNull().default("confirmed"), // confirmed, cancelled
  bookingReference: text("booking_reference").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: text("role").notNull().default("user"), // user, admin, company_manager
  companyId: varchar("company_id"), // For company managers
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
  createdAt: true,
});

export const insertTripSchema = createInsertSchema(trips).omit({
  id: true,
  createdAt: true,
});

export const insertCitySchema = createInsertSchema(cities).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  bookingReference: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Types
export type Company = typeof companies.$inferSelect;
export type Route = typeof routes.$inferSelect;
export type Trip = typeof trips.$inferSelect;
export type City = typeof cities.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type User = typeof users.$inferSelect;

export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type InsertCity = z.infer<typeof insertCitySchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

// Stats interface for admin dashboard
export interface DashboardStats {
  availableTrips: number;
  totalBookings: number;
  totalRevenue: {
    SAR: number;
    YER: number;
  };
  totalCompanies: number;
}

// Additional types for frontend
export type SeatLayout = {
  rows: number;
  seatsPerRow: number;
  aisleAfter: number[];
  occupiedSeats: string[];
};

export type PassengerDetail = {
  seatNumber: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  idNumber: string;
};

export type TripSearchParams = {
  departureCity?: string;
  arrivalCity?: string;
  departureDate?: string;
};
