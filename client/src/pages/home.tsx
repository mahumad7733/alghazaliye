import { useState } from 'react';
import { Navbar } from '@/components/ui/navbar';
import { TripSearch } from '@/components/trip-search';
import { TripCard } from '@/components/trip-card';
import { SeatSelection } from '@/components/seat-selection';
import { BookingForm } from '@/components/booking-form';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { type Trip, type TripSearchParams, type Company } from '@shared/schema';

export default function Home() {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useState<TripSearchParams>({});
  const [selectedTrip, setSelectedTrip] = useState<(Trip & { company: Company }) | null>(null);
  const [showSeatSelection, setShowSeatSelection] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const { data: trips = [], isLoading } = useQuery({
    queryKey: ['/api/trips', searchParams],
    enabled: Object.keys(searchParams).length > 0,
  });

  const { data: companies = [] } = useQuery({
    queryKey: ['/api/companies'],
  });

  const tripsWithCompanies = trips.map((trip: Trip) => ({
    ...trip,
    company: companies.find((company: Company) => company.id === trip.companyId) || {
      id: trip.companyId,
      name: 'Unknown Company',
      logo: null,
      description: '',
      createdAt: new Date(),
    },
  }));

  const handleSearch = (params: TripSearchParams) => {
    setSearchParams(params);
  };

  const handleSelectSeats = (trip: Trip & { company: Company }) => {
    setSelectedTrip(trip);
    setShowSeatSelection(true);
  };

  const handleSeatsSelected = (seats: string[]) => {
    setSelectedSeats(seats);
    setShowSeatSelection(false);
    setShowBookingForm(true);
  };

  const handleBookingComplete = () => {
    setShowBookingForm(false);
    setSelectedTrip(null);
    setSelectedSeats([]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-br from-primary-blue to-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="hero-title">
              {t('findYourPerfectJourney', language)}
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto" data-testid="hero-subtitle">
              {t('bookComfortableTickets', language)}
            </p>
          </div>
          
          <TripSearch onSearch={handleSearch} />
        </div>
      </section>

      {/* Trip Results Section */}
      {Object.keys(searchParams).length > 0 && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900" data-testid="trips-title">
                {t('availableTrips', language)}
              </h2>
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">{t('sortBy', language)}</span>
                <select className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-blue" data-testid="select-sort">
                  <option>{t('departureTime', language)}</option>
                  <option>{t('price', language)}</option>
                  <option>{t('duration', language)}</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-8" data-testid="loading-trips">
                {t('loading', language)}
              </div>
            ) : tripsWithCompanies.length === 0 ? (
              <div className="text-center py-8 text-gray-500" data-testid="no-trips">
                No trips found for your search criteria.
              </div>
            ) : (
              <div className="space-y-4">
                {tripsWithCompanies.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    onSelectSeats={() => handleSelectSeats(trip)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Seat Selection Modal */}
      {showSeatSelection && selectedTrip && (
        <SeatSelection
          trip={selectedTrip}
          onClose={() => setShowSeatSelection(false)}
          onSeatsSelected={handleSeatsSelected}
        />
      )}

      {/* Booking Form Modal */}
      {showBookingForm && selectedTrip && (
        <BookingForm
          trip={selectedTrip}
          selectedSeats={selectedSeats}
          onClose={() => setShowBookingForm(false)}
          onComplete={handleBookingComplete}
        />
      )}
    </div>
  );
}
