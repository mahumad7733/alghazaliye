import { Bus, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { t } from '@/lib/i18n';
import { type Trip, type Company, type SeatLayout } from '@shared/schema';

interface TripCardProps {
  trip: Trip & { company: Company };
  onSelectSeats: () => void;
}

export function TripCard({ trip, onSelectSeats }: TripCardProps) {
  const { language, isRTL } = useLanguage();
  const { formatPrice } = useCurrency();
  
  const busLayout = trip.busLayout as SeatLayout;
  const availableSeats = trip.totalSeats - (busLayout.occupiedSeats?.length || 0);
  
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getDuration = () => {
    const departure = new Date(trip.departureDateTime);
    const arrival = new Date(trip.arrivalDateTime);
    const diffMs = arrival.getTime() - departure.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`trip-card-${trip.id}`}>
      <CardContent className="p-6">
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
          <div className="flex-1">
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-4 flex-row-reverse' : 'space-x-4'} mb-4`}>
              <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                {trip.company.logo ? (
                  <img src={trip.company.logo} alt={trip.company.name} className="w-8 h-8 object-contain" />
                ) : (
                  <Bus className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <div className={isRTL ? 'text-right' : ''}>
                <h3 className={`font-semibold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`company-name-${trip.id}`}>
                  {trip.company.name}
                </h3>
                <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>{trip.company.description}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className={isRTL ? 'text-right' : ''}>
                <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>{t('departure', language)}</p>
                <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`departure-time-${trip.id}`}>
                  {formatTime(trip.departureDateTime)}
                </p>
                <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`departure-city-${trip.id}`}>
                  {trip.departureCity}
                </p>
              </div>
              
              <div className="text-center">
                <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>{t('duration', language)}</p>
                <div className="flex items-center justify-center my-2">
                  <div className="border-t border-gray-300 flex-1"></div>
                  <Bus className="mx-2 text-primary-blue w-4 h-4" />
                  <div className="border-t border-gray-300 flex-1"></div>
                </div>
                <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`duration-${trip.id}`}>
                  {getDuration()}
                </p>
              </div>
              
              <div className={isRTL ? 'text-left' : 'text-right'}>
                <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>{t('arrival', language)}</p>
                <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`arrival-time-${trip.id}`}>
                  {formatTime(trip.arrivalDateTime)}
                </p>
                <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`arrival-city-${trip.id}`}>
                  {trip.arrivalCity}
                </p>
              </div>
            </div>
          </div>
          
          <div className={`${isRTL ? 'lg:mr-6' : 'lg:ml-6'} mt-4 lg:mt-0 flex flex-col ${isRTL ? 'items-start' : 'items-end'}`}>
            <div className={`${isRTL ? 'text-left' : 'text-right'} mb-4`}>
              <p className={`text-2xl font-bold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`} data-testid={`price-${trip.id}`}>
                {formatPrice(trip.priceSAR, trip.priceYER)}
              </p>
              <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>{t('perPerson', language)}</p>
              <p className={`text-sm text-green-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                <CheckCircle className={`w-4 h-4 inline ${isRTL ? 'ml-1' : 'mr-1'}`} />
                <span data-testid={`available-seats-${trip.id}`}>
                  {availableSeats} {t('seatsAvailable', language)}
                </span>
              </p>
            </div>
            <Button 
              className={`btn-primary-orange ${isRTL ? 'arabic-spacing' : ''}`}
              onClick={onSelectSeats}
              data-testid={`button-select-seats-${trip.id}`}
            >
              {t('selectSeats', language)}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}