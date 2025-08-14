import { useState } from 'react';
import { X, ShipWheel } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { t } from '@/lib/i18n';
import { type Trip, type Company, type SeatLayout } from '@shared/schema';

interface SeatSelectionProps {
  trip: Trip & { company: Company };
  onClose: () => void;
  onSeatsSelected: (seats: string[]) => void;
}

export function SeatSelection({ trip, onClose, onSeatsSelected }: SeatSelectionProps) {
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  
  const busLayout = trip.busLayout as SeatLayout;
  const occupiedSeats = busLayout.occupiedSeats || [];

  const generateSeatNumber = (row: number, seat: number): string => {
    const rowLetter = String.fromCharCode(65 + row); // A, B, C, etc.
    return `${rowLetter}${seat + 1}`;
  };

  const handleSeatClick = (seatNumber: string) => {
    if (occupiedSeats.includes(seatNumber)) return;
    
    setSelectedSeats(prev => {
      if (prev.includes(seatNumber)) {
        return prev.filter(seat => seat !== seatNumber);
      } else {
        return [...prev, seatNumber];
      }
    });
  };

  const getSeatClass = (seatNumber: string) => {
    if (occupiedSeats.includes(seatNumber)) {
      return "w-8 h-8 rounded border-2 border-red-500 bg-red-100 cursor-not-allowed";
    }
    if (selectedSeats.includes(seatNumber)) {
      return "w-8 h-8 rounded border-2 border-blue-500 bg-blue-100 hover:bg-blue-200 transition-colors cursor-pointer";
    }
    return "w-8 h-8 rounded border-2 border-green-500 bg-green-100 hover:bg-green-200 transition-colors cursor-pointer";
  };

  const calculateTotal = () => {
    const price = parseFloat(trip.priceSAR);
    return (price * selectedSeats.length).toString();
  };

  const handleContinue = () => {
    if (selectedSeats.length > 0) {
      onSeatsSelected(selectedSeats);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="seat-selection-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            {t('selectYourSeats', language)}
          </DialogTitle>
          <p className="text-gray-600 mt-2" data-testid="trip-details">
            {trip.company.name} - {trip.departureCity} to {trip.arrivalCity} - {new Date(trip.departureDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          {/* Bus Layout */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">{t('busLayout', language)}</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              {/* Driver section */}
              <div className="flex justify-end mb-4">
                <div className="w-8 h-8 bg-gray-300 rounded flex items-center justify-center">
                  <ShipWheel className="w-4 h-4" />
                </div>
              </div>
              
              {/* Seat grid */}
              <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
                {Array.from({ length: busLayout.rows }, (_, rowIndex) => 
                  Array.from({ length: busLayout.seatsPerRow }, (_, seatIndex) => {
                    const seatNumber = generateSeatNumber(rowIndex, seatIndex);
                    const isAisle = busLayout.aisleAfter.includes(seatIndex);
                    
                    return (
                      <div key={`${rowIndex}-${seatIndex}`} className="contents">
                        <button
                          className={getSeatClass(seatNumber)}
                          onClick={() => handleSeatClick(seatNumber)}
                          disabled={occupiedSeats.includes(seatNumber)}
                          data-testid={`seat-${seatNumber}`}
                        >
                          <span className="text-xs font-medium">{seatNumber}</span>
                        </button>
                        {isAisle && <div className="w-8"></div>}
                      </div>
                    );
                  })
                ).flat()}
              </div>
              
              {/* Legend */}
              <div className="flex justify-center space-x-4 mt-6 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-green-500 bg-green-100 rounded mr-2"></div>
                  <span>{t('available', language)}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-blue-500 bg-blue-100 rounded mr-2"></div>
                  <span>{t('selected', language)}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-red-500 bg-red-100 rounded mr-2"></div>
                  <span>{t('occupied', language)}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Selection Summary */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">{t('bookingSummary', language)}</h4>
            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('selectedSeats', language)}</span>
                <span className="font-medium" data-testid="selected-seats-list">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('seatPrice', language)}</span>
                <span className="font-medium" data-testid="seat-price">
                  {formatPrice(trip.priceSAR, trip.priceYER)} each
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('numberOfPassengers', language)}</span>
                <span className="font-medium" data-testid="passenger-count">
                  {selectedSeats.length}
                </span>
              </div>
              <hr />
              <div className="flex justify-between text-lg font-bold">
                <span>{t('total', language)}</span>
                <span data-testid="total-price">
                  {selectedSeats.length > 0 ? formatPrice(calculateTotal(), (parseFloat(trip.priceYER) * selectedSeats.length).toString()) : formatPrice('0', '0')}
                </span>
              </div>
              <Button 
                className="w-full btn-primary-orange"
                onClick={handleContinue}
                disabled={selectedSeats.length === 0}
                data-testid="button-continue"
              >
                {t('continueToPassengerDetails', language)}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
