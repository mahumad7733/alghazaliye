import {
  companies,
  routes,
  trips,
  bookings,
  cities,
  users,
  type Company,
  type InsertCompany,
  type Route,
  type InsertRoute,
  type Trip,
  type InsertTrip,
  type Booking,
  type InsertBooking,
  type City,
  type InsertCity,
  type User,
  type InsertUser,
  type UpsertUser,
  type TripSearchParams,
  type DashboardStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, gte, like, and } from "drizzle-orm";

export interface IStorage {
  // Company operations
  getCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined>;
  deleteCompany(id: string): Promise<boolean>;

  // Route operations
  getRoutes(): Promise<Route[]>;
  getRoute(id: string): Promise<Route | undefined>;
  createRoute(route: InsertRoute): Promise<Route>;
  updateRoute(id: string, route: Partial<InsertRoute>): Promise<Route | undefined>;
  deleteRoute(id: string): Promise<boolean>;

  // Trip operations
  getTrips(): Promise<Trip[]>;
  getTripsBySearch(params: TripSearchParams): Promise<Trip[]>;
  getTrip(id: string): Promise<Trip | undefined>;
  createTrip(trip: InsertTrip): Promise<Trip>;
  updateTrip(id: string, trip: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: string): Promise<boolean>;
  getTripWithDetails(id: string): Promise<(Trip & { company: Company; route: Route }) | undefined>;

  // Booking operations
  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, booking: Partial<InsertBooking>): Promise<Booking | undefined>;
  deleteBooking(id: string): Promise<boolean>;

  // City operations
  getCities(): Promise<City[]>;
  getCity(id: string): Promise<City | undefined>;
  createCity(city: InsertCity): Promise<City>;
  updateCity(id: string, city: Partial<InsertCity>): Promise<City | undefined>;
  deleteCity(id: string): Promise<boolean>;
  getActiveCities(): Promise<City[]>;

  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User | undefined>;
  
  // Statistics
  getStats(): Promise<DashboardStats>;
}

export class DbStorage implements IStorage {
  // Company operations
  async getCompanies(): Promise<Company[]> {
    const result = await db.select().from(companies);
    return result;
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const result = await db.select().from(companies).where(eq(companies.id, id));
    return result[0];
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const result = await db.insert(companies).values(insertCompany).returning();
    return result[0];
  }

  async updateCompany(id: string, updateData: Partial<InsertCompany>): Promise<Company | undefined> {
    const result = await db.update(companies).set(updateData).where(eq(companies.id, id)).returning();
    return result[0];
  }

  async deleteCompany(id: string): Promise<boolean> {
    const result = await db.delete(companies).where(eq(companies.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Route operations
  async getRoutes(): Promise<Route[]> {
    const result = await db.select().from(routes);
    return result;
  }

  async getRoute(id: string): Promise<Route | undefined> {
    const result = await db.select().from(routes).where(eq(routes.id, id));
    return result[0];
  }

  async createRoute(insertRoute: InsertRoute): Promise<Route> {
    const result = await db.insert(routes).values(insertRoute).returning();
    return result[0];
  }

  async updateRoute(id: string, updateData: Partial<InsertRoute>): Promise<Route | undefined> {
    const result = await db.update(routes).set(updateData).where(eq(routes.id, id)).returning();
    return result[0];
  }

  async deleteRoute(id: string): Promise<boolean> {
    const result = await db.delete(routes).where(eq(routes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Trip operations
  async getTrips(): Promise<Trip[]> {
    const result = await db.select().from(trips);
    return result;
  }

  async getTripsBySearch(params: TripSearchParams): Promise<Trip[]> {
    const conditions = [];
    
    if (params.departureCity) {
      conditions.push(like(trips.departureCity, `%${params.departureCity}%`));
    }
    
    if (params.arrivalCity) {
      conditions.push(like(trips.arrivalCity, `%${params.arrivalCity}%`));
    }
    
    if (params.departureDate) {
      const searchDate = new Date(params.departureDate);
      conditions.push(gte(trips.departureDateTime, searchDate));
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const result = await db.select().from(trips).where(whereClause);
    return result.filter(trip => trip.status === "available");
  }

  async getTrip(id: string): Promise<Trip | undefined> {
    const result = await db.select().from(trips).where(eq(trips.id, id));
    return result[0];
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const result = await db.insert(trips).values(insertTrip).returning();
    return result[0];
  }

  async updateTrip(id: string, updateData: Partial<InsertTrip>): Promise<Trip | undefined> {
    const result = await db.update(trips).set(updateData).where(eq(trips.id, id)).returning();
    return result[0];
  }

  async deleteTrip(id: string): Promise<boolean> {
    const result = await db.delete(trips).where(eq(trips.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getTripWithDetails(id: string): Promise<(Trip & { company: Company; route: Route }) | undefined> {
    const result = await db
      .select()
      .from(trips)
      .leftJoin(companies, eq(companies.id, trips.companyId))
      .leftJoin(routes, eq(routes.id, trips.routeId))
      .where(eq(trips.id, id));
    
    if (!result[0] || !result[0].companies || !result[0].routes) return undefined;
    
    return {
      ...result[0].trips,
      company: result[0].companies,
      route: result[0].routes,
    };
  }

  // Booking operations
  async getBookings(): Promise<Booking[]> {
    const result = await db.select().from(bookings);
    return result;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id));
    return result[0];
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const bookingData = {
      ...insertBooking,
      bookingReference: `BG${Date.now()}${Math.floor(Math.random() * 1000)}`,
    };
    const result = await db.insert(bookings).values(bookingData).returning();
    return result[0];
  }

  async updateBooking(id: string, updateData: Partial<InsertBooking>): Promise<Booking | undefined> {
    const result = await db.update(bookings).set(updateData).where(eq(bookings.id, id)).returning();
    return result[0];
  }

  async deleteBooking(id: string): Promise<boolean> {
    const result = await db.delete(bookings).where(eq(bookings.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // City operations
  async getCities(): Promise<City[]> {
    const result = await db.select().from(cities);
    return result;
  }

  async getCity(id: string): Promise<City | undefined> {
    const result = await db.select().from(cities).where(eq(cities.id, id));
    return result[0];
  }

  async createCity(insertCity: InsertCity): Promise<City> {
    const result = await db.insert(cities).values(insertCity).returning();
    return result[0];
  }

  async updateCity(id: string, updateData: Partial<InsertCity>): Promise<City | undefined> {
    const result = await db.update(cities).set(updateData).where(eq(cities.id, id)).returning();
    return result[0];
  }

  async deleteCity(id: string): Promise<boolean> {
    const result = await db.delete(cities).where(eq(cities.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getActiveCities(): Promise<City[]> {
    const result = await db.select().from(cities).where(eq(cities.isActive, true));
    return result;
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    if (userData.id) {
      // Update existing user
      const result = await db.update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.id, userData.id))
        .returning();
      
      if (result[0]) return result[0];
    }
    
    // Create new user
    const result = await db.insert(users).values({
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    return result[0];
  }

  async getUsers(): Promise<User[]> {
    const result = await db.select().from(users);
    return result;
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const result = await db.update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    return result[0];
  }

  // Statistics
  async getStats(): Promise<DashboardStats> {
    try {
      const [tripsResult, bookingsResult, companiesResult] = await Promise.all([
        db.select().from(trips).where(eq(trips.status, "available")),
        db.select().from(bookings),
        db.select().from(companies),
      ]);
      
      const availableTrips = tripsResult.length;
      const totalBookings = bookingsResult.length;
      const totalCompanies = companiesResult.length;
      
      let totalRevenueSAR = 0;
      let totalRevenueYER = 0;
      
      for (const booking of bookingsResult) {
        const amount = parseFloat(booking.totalAmount);
        if (booking.currency === "SAR") {
          totalRevenueSAR += amount;
        } else if (booking.currency === "YER") {
          totalRevenueYER += amount;
        }
      }
      
      return {
        availableTrips,
        totalBookings,
        totalRevenue: { SAR: totalRevenueSAR, YER: totalRevenueYER },
        totalCompanies,
      };
    } catch (error) {
      console.error('Error fetching stats:', error);
      return {
        availableTrips: 0,
        totalBookings: 0,
        totalRevenue: { SAR: 0, YER: 0 },
        totalCompanies: 0,
      };
    }
  }
}

export const storage = new DbStorage();