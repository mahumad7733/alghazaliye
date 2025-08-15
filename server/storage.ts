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
  type SeatLayout,
  type DashboardStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, gte } from "drizzle-orm";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private companies: Map<string, Company> = new Map();
  private routes: Map<string, Route> = new Map();
  private trips: Map<string, Trip> = new Map();
  private bookings: Map<string, Booking> = new Map();
  private cities: Map<string, City> = new Map();
  protected users: Map<string, User> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Add some initial companies
    const company1: Company = {
      id: "comp-1",
      name: "Yemen Express",
      logo: null,
      description: "Luxury Coach Service",
      createdAt: new Date(),
    };

    const company2: Company = {
      id: "comp-2",
      name: "Al-Safwa Transport",
      logo: null,
      description: "Standard Coach Service",
      createdAt: new Date(),
    };

    this.companies.set(company1.id, company1);
    this.companies.set(company2.id, company2);

    // Add some initial routes
    const route1: Route = {
      id: "route-1",
      name: "Sana'a to Aden Express",
      departureCities: ["Sana'a"],
      arrivalCity: "Aden",
      createdAt: new Date(),
    };

    const route2: Route = {
      id: "route-2",
      name: "Riyadh to Jeddah Highway",
      departureCities: ["Riyadh"],
      arrivalCity: "Jeddah",
      createdAt: new Date(),
    };

    this.routes.set(route1.id, route1);
    this.routes.set(route2.id, route2);

    // Add some initial trips
    const busLayout: SeatLayout = {
      rows: 10,
      seatsPerRow: 4,
      aisleAfter: [2],
      occupiedSeats: ["B3"],
    };

    const trip1: Trip = {
      id: "trip-1",
      companyId: company1.id,
      routeId: route1.id,
      departureCity: "Sana'a",
      arrivalCity: "Aden",
      departureDateTime: new Date("2024-03-15T08:00:00"),
      arrivalDateTime: new Date("2024-03-15T14:30:00"),
      priceYER: "240000",
      priceSAR: "320",
      totalSeats: 40,
      busLayout: busLayout,
      status: "available",
      createdAt: new Date(),
    };

    const trip2: Trip = {
      id: "trip-2",
      companyId: company2.id,
      routeId: route1.id,
      departureCity: "Sana'a",
      arrivalCity: "Aden",
      departureDateTime: new Date("2024-03-15T14:00:00"),
      arrivalDateTime: new Date("2024-03-15T21:15:00"),
      priceYER: "210000",
      priceSAR: "280",
      totalSeats: 40,
      busLayout: busLayout,
      status: "available",
      createdAt: new Date(),
    };

    this.trips.set(trip1.id, trip1);
    this.trips.set(trip2.id, trip2);

    // Add some initial cities
    const city1: City = {
      id: "city-1",
      name: "Sana'a",
      nameAr: "صنعاء",
      country: "YE",
      isActive: true,
      createdAt: new Date(),
    };

    const city2: City = {
      id: "city-2",
      name: "Aden",
      nameAr: "عدن",
      country: "YE",
      isActive: true,
      createdAt: new Date(),
    };

    const city3: City = {
      id: "city-3",
      name: "Riyadh",
      nameAr: "الرياض",
      country: "SA",
      isActive: true,
      createdAt: new Date(),
    };

    const city4: City = {
      id: "city-4",
      name: "Jeddah",
      nameAr: "جدة",
      country: "SA",
      isActive: true,
      createdAt: new Date(),
    };

    this.cities.set(city1.id, city1);
    this.cities.set(city2.id, city2);
    this.cities.set(city3.id, city3);
    this.cities.set(city4.id, city4);
  }

  // Company operations
  async getCompanies(): Promise<Company[]> {
    return Array.from(this.companies.values());
  }

  async getCompany(id: string): Promise<Company | undefined> {
    return this.companies.get(id);
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const company: Company = {
      ...insertCompany,
      id,
      logo: insertCompany.logo || null,
      description: insertCompany.description || null,
      createdAt: new Date(),
    };
    this.companies.set(id, company);
    return company;
  }

  async updateCompany(id: string, updateData: Partial<InsertCompany>): Promise<Company | undefined> {
    const company = this.companies.get(id);
    if (!company) return undefined;
    
    const updatedCompany = { ...company, ...updateData };
    this.companies.set(id, updatedCompany);
    return updatedCompany;
  }

  async deleteCompany(id: string): Promise<boolean> {
    return this.companies.delete(id);
  }

  // Route operations
  async getRoutes(): Promise<Route[]> {
    return Array.from(this.routes.values());
  }

  async getRoute(id: string): Promise<Route | undefined> {
    return this.routes.get(id);
  }

  async createRoute(insertRoute: InsertRoute): Promise<Route> {
    const id = randomUUID();
    const route: Route = {
      ...insertRoute,
      id,
      createdAt: new Date(),
    };
    this.routes.set(id, route);
    return route;
  }

  async updateRoute(id: string, updateData: Partial<InsertRoute>): Promise<Route | undefined> {
    const route = this.routes.get(id);
    if (!route) return undefined;
    
    const updatedRoute = { ...route, ...updateData };
    this.routes.set(id, updatedRoute);
    return updatedRoute;
  }

  async deleteRoute(id: string): Promise<boolean> {
    return this.routes.delete(id);
  }

  // Trip operations
  async getTrips(): Promise<Trip[]> {
    return Array.from(this.trips.values());
  }

  async getTripsBySearch(params: TripSearchParams): Promise<Trip[]> {
    let trips = Array.from(this.trips.values());
    
    if (params.departureCity) {
      trips = trips.filter(trip => 
        trip.departureCity.toLowerCase().includes(params.departureCity!.toLowerCase())
      );
    }
    
    if (params.arrivalCity) {
      trips = trips.filter(trip => 
        trip.arrivalCity.toLowerCase().includes(params.arrivalCity!.toLowerCase())
      );
    }
    
    if (params.departureDate) {
      const searchDate = new Date(params.departureDate);
      trips = trips.filter(trip => {
        const tripDate = new Date(trip.departureDateTime);
        return tripDate.toDateString() === searchDate.toDateString();
      });
    }
    
    return trips.filter(trip => trip.status === "available");
  }

  async getTrip(id: string): Promise<Trip | undefined> {
    return this.trips.get(id);
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const id = randomUUID();
    const trip: Trip = {
      ...insertTrip,
      id,
      status: insertTrip.status || 'available',
      createdAt: new Date(),
    };
    this.trips.set(id, trip);
    return trip;
  }

  async updateTrip(id: string, updateData: Partial<InsertTrip>): Promise<Trip | undefined> {
    const trip = this.trips.get(id);
    if (!trip) return undefined;
    
    const updatedTrip = { ...trip, ...updateData };
    this.trips.set(id, updatedTrip);
    return updatedTrip;
  }

  async deleteTrip(id: string): Promise<boolean> {
    return this.trips.delete(id);
  }

  async getTripWithDetails(id: string): Promise<(Trip & { company: Company; route: Route }) | undefined> {
    const trip = this.trips.get(id);
    if (!trip) return undefined;
    
    const company = this.companies.get(trip.companyId);
    const route = this.routes.get(trip.routeId);
    
    if (!company || !route) return undefined;
    
    return { ...trip, company, route };
  }

  // Booking operations
  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values());
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const bookingReference = `BG${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
    
    const booking: Booking = {
      ...insertBooking,
      id,
      status: insertBooking.status || 'pending',
      bookingReference,
      createdAt: new Date(),
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(id: string, updateData: Partial<InsertBooking>): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking = { ...booking, ...updateData };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async deleteBooking(id: string): Promise<boolean> {
    return this.bookings.delete(id);
  }

  // City operations
  async getCities(): Promise<City[]> {
    return Array.from(this.cities.values());
  }

  async getCity(id: string): Promise<City | undefined> {
    return this.cities.get(id);
  }

  async createCity(insertCity: InsertCity): Promise<City> {
    const id = randomUUID();
    const city: City = {
      ...insertCity,
      id,
      isActive: insertCity.isActive !== undefined ? insertCity.isActive : true,
      createdAt: new Date(),
    };
    this.cities.set(id, city);
    return city;
  }

  async updateCity(id: string, updateData: Partial<InsertCity>): Promise<City | undefined> {
    const city = this.cities.get(id);
    if (!city) return undefined;
    
    const updatedCity = { ...city, ...updateData };
    this.cities.set(id, updatedCity);
    return updatedCity;
  }

  async deleteCity(id: string): Promise<boolean> {
    return this.cities.delete(id);
  }

  async getActiveCities(): Promise<City[]> {
    return Array.from(this.cities.values()).filter(city => city.isActive);
  }

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    
    const user: User = {
      ...userData,
      id: userData.id || randomUUID(),
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    } as User;
    
    this.users.set(user.id, user);
    return user;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = {
      ...user,
      role,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Statistics
  async getStats(): Promise<DashboardStats> {
    const availableTrips = Array.from(this.trips.values()).filter(trip => trip.status === "available").length;
    const totalBookings = this.bookings.size;
    const totalCompanies = this.companies.size;
    
    let totalRevenueSAR = 0;
    let totalRevenueYER = 0;
    
    for (const booking of this.bookings.values()) {
      if (booking.currency === "SAR") {
        totalRevenueSAR += parseFloat(booking.totalAmount);
      } else if (booking.currency === "YER") {
        totalRevenueYER += parseFloat(booking.totalAmount);
      }
    }
    
    return {
      availableTrips,
      totalBookings,
      totalRevenue: { SAR: totalRevenueSAR, YER: totalRevenueYER },
      totalCompanies,
    };
  }
}

// PostgreSQL Database Storage Implementation
class DbStorage implements IStorage {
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

  async getTrips(): Promise<Trip[]> {
    const result = await db.select().from(trips);
    return result;
  }

  async getTripsBySearch(params: TripSearchParams): Promise<Trip[]> {
    let query = db.select().from(trips);
    
    if (params.departureCity) {
      query = query.where(eq(trips.departureCity, params.departureCity));
    }
    
    if (params.arrivalCity) {
      query = query.where(eq(trips.arrivalCity, params.arrivalCity));
    }
    
    if (params.departureDate) {
      query = query.where(gte(trips.departureDateTime, new Date(params.departureDate)));
    }
    
    const result = await query;
    return result;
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

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    if (!userData.id) {
      const result = await db.insert(users).values(userData).returning();
      return result[0];
    }
    
    const existing = await this.getUser(userData.id);
    if (existing) {
      const result = await db.update(users).set(userData).where(eq(users.id, userData.id)).returning();
      return result[0];
    } else {
      const result = await db.insert(users).values(userData).returning();
      return result[0];
    }
  }

  async getUsers(): Promise<User[]> {
    const result = await db.select().from(users);
    return result;
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const result = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return result[0];
  }

  async getStats(): Promise<DashboardStats> {
    try {
      const [tripsResult, bookingsResult, companiesResult, revenueResult] = await Promise.all([
        db.execute(`SELECT COUNT(*) as count FROM trips WHERE status = 'available'`),
        db.execute(`SELECT COUNT(*) as count FROM bookings`),
        db.execute(`SELECT COUNT(*) as count FROM companies`),
        db.execute(`
          SELECT 
            currency,
            SUM(total_amount::decimal) as total
          FROM bookings 
          WHERE status = 'confirmed'
          GROUP BY currency
        `)
      ]);

      const availableTrips = Number(tripsResult.rows[0]?.count || 0);
      const totalBookings = Number(bookingsResult.rows[0]?.count || 0);
      const totalCompanies = Number(companiesResult.rows[0]?.count || 0);

      let totalRevenueSAR = 0;
      let totalRevenueYER = 0;

      for (const row of revenueResult.rows) {
        if (row.currency === 'SAR') {
          totalRevenueSAR = Number(row.total || 0);
        } else if (row.currency === 'YER') {
          totalRevenueYER = Number(row.total || 0);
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
