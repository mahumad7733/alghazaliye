import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { apiRequest } from '@/lib/queryClient';
import { t } from '@/lib/i18n';
import { type Trip, type Company, type PassengerDetail } from '@shared/schema';

interface BookingFormProps {
  trip: Trip & { company: Company };
  selectedSeats: string[];
  onClose: () => void;
  onComplete: () => void;
}

export function BookingForm({ trip, selectedSeats, onClose, onComplete }: BookingFormProps) {
  const { language } = useLanguage();
  const { currency, formatPrice } = useCurrency();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [passengerDetails, setPassengerDetails] = useState<PassengerDetail[]>(
    selectedSeats.map(seat => ({
      seatNumber: seat,
      firstName: '',
      lastName: '',
      phoneNumber: '',
      idNumber: '',
    }))
  );
  
  const [paymentMethod, setPaymentMethod] = useState('cash');

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      return apiRequest('POST', '/api/bookings', bookingData);
    },
    onSuccess: () => {
      toast({
        title: t('success', language),
        description: `${t('confirmBooking', language)} completed successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/trips'] });
      onComplete();
    },
    onError: (error) => {
      toast({
        title: t('error', language),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updatePassengerDetail = (index: number, field: keyof PassengerDetail, value: string) => {
    setPassengerDetails(prev => 
      prev.map((passenger, i) => 
        i === index ? { ...passenger, [field]: value } : passenger
      )
    );
  };

  const calculateTotal = () => {
    const basePrice = currency === 'SAR' ? parseFloat(trip.priceSAR) : parseFloat(trip.priceYER);
    return basePrice * selectedSeats.length;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const isValid = passengerDetails.every(passenger => 
      passenger.firstName && passenger.lastName && passenger.phoneNumber && passenger.idNumber
    );
    
    if (!isValid) {
      toast({
        title: t('error', language),
        description: 'Please fill in all passenger details',
        variant: 'destructive',
      });
      return;
    }

    const bookingData = {
      tripId: trip.id,
      passengerDetails,
      selectedSeats,
      totalAmount: calculateTotal().toString(),
      currency,
      paymentMethod,
      status: 'confirmed',
    };

    bookingMutation.mutate(bookingData);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="booking-form-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            {t('passengerInformation', language)}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          {/* Passenger Details */}
          {passengerDetails.map((passenger, index) => (
            <div key={passenger.seatNumber} className="border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-4" data-testid={`passenger-${index + 1}-title`}>
                Passenger {index + 1} (Seat {passenger.seatNumber})
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('firstName', language)}
                  </Label>
                  <Input
                    type="text"
                    value={passenger.firstName}
                    onChange={(e) => updatePassengerDetail(index, 'firstName', e.target.value)}
                    required
                    data-testid={`input-first-name-${index}`}
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('lastName', language)}
                  </Label>
                  <Input
                    type="text"
                    value={passenger.lastName}
                    onChange={(e) => updatePassengerDetail(index, 'lastName', e.target.value)}
                    required
                    data-testid={`input-last-name-${index}`}
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('phoneNumber', language)}
                  </Label>
                  <Input
                    type="tel"
                    value={passenger.phoneNumber}
                    onChange={(e) => updatePassengerDetail(index, 'phoneNumber', e.target.value)}
                    required
                    data-testid={`input-phone-${index}`}
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('idNumber', language)}
                  </Label>
                  <Input
                    type="text"
                    value={passenger.idNumber}
                    onChange={(e) => updatePassengerDetail(index, 'idNumber', e.target.value)}
                    required
                    data-testid={`input-id-${index}`}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Payment Method */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-4">{t('paymentMethod', language)}</h4>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="cash" id="cash" data-testid="payment-cash" />
                <Label htmlFor="cash">{t('cashOnDeparture', language)}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="card" id="card" data-testid="payment-card" />
                <Label htmlFor="card">{t('creditDebitCard', language)}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="wallet" id="wallet" data-testid="payment-wallet" />
                <Label htmlFor="wallet">{t('digitalWallet', language)}</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">{t('bookingSummary', language)}</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('trip', language)}:</span>
                <span data-testid="summary-trip">
                  {trip.departureCity} to {trip.arrivalCity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('date', language)}:</span>
                <span data-testid="summary-date">
                  {new Date(trip.departureDateTime).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('time', language)}:</span>
                <span data-testid="summary-time">
                  {new Date(trip.departureDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('seats', language)}:</span>
                <span data-testid="summary-seats">{selectedSeats.join(', ')}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>{t('total', language)}:</span>
                <span data-testid="summary-total">
                  {formatPrice(
                    (parseFloat(trip.priceSAR) * selectedSeats.length).toString(),
                    (parseFloat(trip.priceYER) * selectedSeats.length).toString()
                  )}
                </span>
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full btn-primary-orange"
            disabled={bookingMutation.isPending}
            data-testid="button-confirm-booking"
          >
            {bookingMutation.isPending ? t('loading', language) : t('confirmBooking', language)}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
