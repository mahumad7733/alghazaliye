import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, User, CreditCard } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { t } from '@/lib/i18n';
import { type Trip } from '@shared/schema';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

const bookingSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number is required'),
  idNumber: z.string().min(5, 'ID number is required'),
  paymentMethod: z.enum(['credit_card', 'debit_card', 'bank_transfer', 'cash']),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  trip: Trip | null;
  selectedSeats: string[];
  isOpen: boolean;
  onClose: () => void;
  onBookingComplete: (bookingId: string) => void;
}

export function BookingForm({ trip, selectedSeats, isOpen, onClose, onBookingComplete }: BookingFormProps) {
  const { language, isRTL } = useLanguage();
  const { formatPrice } = useCurrency();
  const [step, setStep] = useState(1);
  const queryClient = useQueryClient();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      idNumber: '',
      paymentMethod: 'credit_card',
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const totalAmount = selectedSeats.length * parseFloat(trip?.priceSAR || '0');
      
      return await apiRequest('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: trip?.id,
          selectedSeats,
          passengerDetails: data,
          totalAmount: totalAmount.toString(),
          currency: 'SAR',
          paymentMethod: data.paymentMethod,
        }),
      });
    },
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trips'] });
      onBookingComplete(booking.id);
      handleClose();
    },
  });

  const handleSubmit = (data: BookingFormData) => {
    if (step === 1) {
      setStep(2);
    } else {
      createBookingMutation.mutate(data);
    }
  };

  const handleClose = () => {
    setStep(1);
    form.reset();
    onClose();
  };

  if (!trip) return null;

  const totalAmount = selectedSeats.length * parseFloat(trip.priceSAR);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`max-w-2xl max-h-[90vh] overflow-y-auto ${isRTL ? 'rtl' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="booking-form-title">
            {step === 1 ? t('passengerDetails', language) : t('paymentDetails', language)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Trip Summary */}
          <Card>
            <CardHeader>
              <CardTitle className={`text-lg ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {t('tripSummary', language)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className={`grid grid-cols-2 gap-4 text-sm ${isRTL ? 'text-right' : ''}`}>
                <div>
                  <p className={`text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>{t('route', language)}</p>
                  <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`} data-testid="booking-route">
                    {trip.departureCity} → {trip.arrivalCity}
                  </p>
                </div>
                <div>
                  <p className={`text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>{t('date', language)}</p>
                  <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`} data-testid="booking-date">
                    {new Date(trip.departureDateTime).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                  </p>
                </div>
                <div>
                  <p className={`text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>{t('time', language)}</p>
                  <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`} data-testid="booking-time">
                    {new Date(trip.departureDateTime).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <p className={`text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>{t('seats', language)}</p>
                  <div className={`flex ${isRTL ? 'flex-row-reverse' : ''} flex-wrap gap-1`}>
                    {selectedSeats.map(seat => (
                      <Badge key={seat} variant="secondary" data-testid={`booking-seat-${seat}`}>
                        {seat}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className={`pt-3 border-t ${isRTL ? 'text-right' : ''}`}>
                <p className={`text-lg font-bold text-primary-blue ${isRTL ? 'arabic-spacing' : ''}`} data-testid="booking-total">
                  {t('total', language)}: {formatPrice(totalAmount.toString(), (totalAmount * 120).toString())}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Form Content */}
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {step === 1 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-full-name">
                      {t('fullName', language)} *
                    </Label>
                    <div className="relative">
                      <Input
                        {...form.register('fullName')}
                        className={`${isRTL ? 'pr-10 text-right arabic-spacing' : 'pl-10'}`}
                        placeholder={t('enterFullName', language)}
                        data-testid="input-full-name"
                      />
                      <User className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                    </div>
                    {form.formState.errors.fullName && (
                      <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                        {form.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-email">
                      {t('email', language)} *
                    </Label>
                    <Input
                      {...form.register('email')}
                      type="email"
                      className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
                      placeholder={t('enterEmail', language)}
                      data-testid="input-email"
                    />
                    {form.formState.errors.email && (
                      <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-phone">
                      {t('phone', language)} *
                    </Label>
                    <Input
                      {...form.register('phone')}
                      type="tel"
                      className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
                      placeholder={t('enterPhone', language)}
                      data-testid="input-phone"
                    />
                    {form.formState.errors.phone && (
                      <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                        {form.formState.errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-id-number">
                      {t('idNumber', language)} *
                    </Label>
                    <Input
                      {...form.register('idNumber')}
                      className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
                      placeholder={t('enterIdNumber', language)}
                      data-testid="input-id-number"
                    />
                    {form.formState.errors.idNumber && (
                      <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                        {form.formState.errors.idNumber.message}
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-payment-method">
                    {t('paymentMethod', language)} *
                  </Label>
                  <Select
                    value={form.watch('paymentMethod')}
                    onValueChange={(value) => form.setValue('paymentMethod', value as any)}
                  >
                    <SelectTrigger className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="select-payment-method">
                      <SelectValue placeholder={t('selectPaymentMethod', language)} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">{t('creditCard', language)}</SelectItem>
                      <SelectItem value="debit_card">{t('debitCard', language)}</SelectItem>
                      <SelectItem value="bank_transfer">{t('bankTransfer', language)}</SelectItem>
                      <SelectItem value="cash">{t('cash', language)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Card className="bg-green-50">
                  <CardContent className="p-4">
                    <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2 text-green-700`}>
                      <CheckCircle className="w-5 h-5" />
                      <p className={`font-semibold ${isRTL ? 'arabic-spacing' : ''}`}>
                        {t('bookingConfirmation', language)}
                      </p>
                    </div>
                    <p className={`text-sm text-green-600 mt-2 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                      {t('bookingConfirmationText', language)}
                    </p>
                  </CardContent>
                </Card>
              </>
            )}

            <DialogFooter className={`${isRTL ? 'flex-row-reverse' : ''} gap-2`}>
              <Button 
                type="button" 
                variant="outline" 
                onClick={step === 1 ? handleClose : () => setStep(1)}
                className={isRTL ? 'arabic-spacing' : ''}
                data-testid="button-back"
              >
                {step === 1 ? t('cancel', language) : t('back', language)}
              </Button>
              <Button 
                type="submit" 
                className={`btn-primary-orange ${isRTL ? 'arabic-spacing' : ''}`}
                disabled={createBookingMutation.isPending}
                data-testid="button-continue"
              >
                {step === 1 ? t('continue', language) : 
                 createBookingMutation.isPending ? t('processing', language) : t('confirmBooking', language)}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}