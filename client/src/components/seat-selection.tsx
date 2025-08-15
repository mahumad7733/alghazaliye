import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { t } from '@/lib/i18n';
import { type Trip, type SeatLayout } from '@shared/schema';

interface SeatSelectionProps {
  trip: Trip | null;
  isOpen: boolean;
  onClose: () => void;
  onProceedToBooking: (selectedSeats: string[]) => void;
}

export function SeatSelection({ trip, isOpen, onClose, onProceedToBooking }: SeatSelectionProps) {
  const { language, isRTL } = useLanguage();
  const { formatPrice } = useCurrency();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedSeats([]);
    }
  }, [isOpen]);

  if (!trip) return null;

  const busLayout = trip.busLayout as SeatLayout;
  const occupiedSeats = busLayout.occupiedSeats || [];

  const getSeatStatus = (seatId: string) => {
    if (occupiedSeats.includes(seatId)) return 'occupied';
    if (selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  };

  const handleSeatClick = (seatId: string) => {
    if (occupiedSeats.includes(seatId)) return;

    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(id => id !== seatId)
        : [...prev, seatId]
    );
  };

  const getSeatIcon = (seatId: string) => {
    const status = getSeatStatus(seatId);
    const baseClasses = "w-8 h-8 rounded-md border-2 flex items-center justify-center text-xs font-medium cursor-pointer transition-colors";
    
    switch (status) {
      case 'occupied':
        return `${baseClasses} bg-red-500 border-red-600 text-white cursor-not-allowed`;
      case 'selected':
        return `${baseClasses} bg-green-500 border-green-600 text-white`;
      case 'available':
        return `${baseClasses} bg-gray-100 border-gray-300 text-gray-600 hover:bg-blue-100 hover:border-blue-300`;
      default:
        return baseClasses;
    }
  };

  const renderBusLayout = () => {
    const rows = busLayout.rows || 10;
    const seatsPerRow = busLayout.seatsPerRow || 4;
    
    return (
      <div className="bg-gray-50 rounded-lg p-6 max-w-md mx-auto">
        {/* Driver Section */}
        <div className={`mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className={`w-12 h-8 bg-gray-400 rounded-md ${isRTL ? 'ml-auto' : 'mr-auto'} mb-2`}></div>
          <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>{t('driver', language)}</p>
        </div>
        
        {/* Seats Grid */}
        <div className="space-y-3">
          {Array.from({ length: rows }, (_, rowIndex) => (
            <div key={rowIndex} className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className={`text-xs text-gray-500 w-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                {rowIndex + 1}
              </span>
              <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {Array.from({ length: seatsPerRow }, (_, seatIndex) => {
                  const seatId = `${rowIndex + 1}${String.fromCharCode(65 + seatIndex)}`;
                  return (
                    <div
                      key={seatId}
                      className={getSeatIcon(seatId)}
                      onClick={() => handleSeatClick(seatId)}
                      data-testid={`seat-${seatId}`}
                    >
                      {seatId}
                    </div>
                  );
                })}
              </div>
              {/* Aisle gap in the middle */}
              {seatsPerRow === 4 && (
                <div className="w-4"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const totalPrice = selectedSeats.length * parseFloat(trip.priceSAR);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-2xl ${isRTL ? 'rtl' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="seat-selection-title">
            {t('selectSeats', language)}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Trip Info */}
          <div className={`bg-gray-50 p-4 rounded-lg ${isRTL ? 'text-right' : ''}`}>
            <h3 className={`font-semibold mb-2 ${isRTL ? 'arabic-spacing' : ''}`} data-testid="trip-details">
              {trip.departureCity} → {trip.arrivalCity}
            </h3>
            <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
              {new Date(trip.departureDateTime).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')} • 
              {new Date(trip.departureDateTime).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          {/* Seat Legend */}
          <div className={`flex ${isRTL ? 'flex-row-reverse' : ''} gap-6 text-sm`}>
            <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2`}>
              <div className="w-4 h-4 bg-gray-100 border-2 border-gray-300 rounded-sm"></div>
              <span className={isRTL ? 'arabic-spacing' : ''}>{t('available', language)}</span>
            </div>
            <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2`}>
              <div className="w-4 h-4 bg-green-500 border-2 border-green-600 rounded-sm"></div>
              <span className={isRTL ? 'arabic-spacing' : ''}>{t('selected', language)}</span>
            </div>
            <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2`}>
              <div className="w-4 h-4 bg-red-500 border-2 border-red-600 rounded-sm"></div>
              <span className={isRTL ? 'arabic-spacing' : ''}>{t('occupied', language)}</span>
            </div>
          </div>

          {/* Bus Layout */}
          {renderBusLayout()}

          {/* Selected Seats Summary */}
          {selectedSeats.length > 0 && (
            <div className={`bg-blue-50 p-4 rounded-lg ${isRTL ? 'text-right' : ''}`}>
              <h4 className={`font-semibold mb-2 ${isRTL ? 'arabic-spacing' : ''}`} data-testid="selected-seats-summary">
                {t('selectedSeats', language)} ({selectedSeats.length})
              </h4>
              <div className={`flex ${isRTL ? 'flex-row-reverse' : ''} flex-wrap gap-2 mb-3`}>
                {selectedSeats.map(seatId => (
                  <Badge key={seatId} variant="secondary" data-testid={`selected-seat-${seatId}`}>
                    {seatId}
                  </Badge>
                ))}
              </div>
              <p className={`text-lg font-bold text-blue-600 ${isRTL ? 'arabic-spacing' : ''}`} data-testid="total-price">
                {t('total', language)}: {formatPrice(totalPrice.toString(), (totalPrice * 120).toString())}
              </p>
            </div>
          )}
        </div>

        <DialogFooter className={isRTL ? 'flex-row-reverse' : ''}>
          <Button 
            variant="outline" 
            onClick={onClose}
            className={isRTL ? 'arabic-spacing' : ''}
            data-testid="button-cancel"
          >
            {t('cancel', language)}
          </Button>
          <Button 
            className={`btn-primary-orange ${isRTL ? 'arabic-spacing' : ''}`}
            onClick={() => onProceedToBooking(selectedSeats)}
            disabled={selectedSeats.length === 0}
            data-testid="button-proceed-booking"
          >
            {t('proceedToBooking', language)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}