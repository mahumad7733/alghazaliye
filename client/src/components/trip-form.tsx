import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { apiRequest } from '@/lib/queryClient';
import { t } from '@/lib/i18n';
import { type Company, type Route, type SeatLayout } from '@shared/schema';

interface TripFormProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TripForm({ isOpen, onClose }: TripFormProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    companyId: '',
    routeId: '',
    departureCity: '',
    arrivalCity: '',
    departureDateTime: '',
    arrivalDateTime: '',
    priceSAR: '',
    priceYER: '',
    totalSeats: '40',
    status: 'available',
  });

  const { data: companies = [] } = useQuery<Company[]>({
    queryKey: ['/api/companies'],
  });

  const { data: routes = [] } = useQuery<Route[]>({
    queryKey: ['/api/routes'],
  });

  const selectedRoute = routes.find((route: Route) => route.id === formData.routeId);

  const tripMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/trips', data);
    },
    onSuccess: () => {
      toast({
        title: t('success', language),
        description: 'Trip saved successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/trips'] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: t('error', language),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRouteChange = (routeId: string) => {
    const route = routes.find((r: Route) => r.id === routeId);
    setFormData(prev => ({
      ...prev,
      routeId,
      departureCity: '',
      arrivalCity: route?.arrivalCity || '',
    }));
  };

  const generateDefaultBusLayout = (totalSeats: number): SeatLayout => {
    const seatsPerRow = 4;
    const rows = Math.ceil(totalSeats / seatsPerRow);
    
    return {
      rows,
      seatsPerRow,
      aisleAfter: [1], // Aisle after 2nd seat (index 1)
      occupiedSeats: [],
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.companyId) {
      toast({
        title: t('error', language),
        description: 'Please select a company',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.routeId) {
      toast({
        title: t('error', language),
        description: 'Please select a route',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.departureCity) {
      toast({
        title: t('error', language),
        description: 'Please select a departure city',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.departureDateTime || !formData.arrivalDateTime) {
      toast({
        title: t('error', language),
        description: 'Please set departure and arrival times',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.priceSAR || !formData.priceYER) {
      toast({
        title: t('error', language),
        description: 'Please set prices for both currencies',
        variant: 'destructive',
      });
      return;
    }

    const departureDate = new Date(formData.departureDateTime);
    const arrivalDate = new Date(formData.arrivalDateTime);

    if (arrivalDate <= departureDate) {
      toast({
        title: t('error', language),
        description: 'Arrival time must be after departure time',
        variant: 'destructive',
      });
      return;
    }

    const tripData = {
      ...formData,
      departureDateTime: departureDate.toISOString(),
      arrivalDateTime: arrivalDate.toISOString(),
      totalSeats: parseInt(formData.totalSeats),
      busLayout: generateDefaultBusLayout(parseInt(formData.totalSeats)),
    };

    tripMutation.mutate(tripData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="trip-form-modal">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            {t('addTrip', language)}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Company
              </Label>
              <Select 
                value={formData.companyId} 
                onValueChange={(value) => handleInputChange('companyId', value)}
              >
                <SelectTrigger data-testid="select-company">
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company: Company) => (
                    <SelectItem 
                      key={company.id} 
                      value={company.id}
                      data-testid={`option-company-${company.id}`}
                    >
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Route
              </Label>
              <Select 
                value={formData.routeId} 
                onValueChange={handleRouteChange}
              >
                <SelectTrigger data-testid="select-route">
                  <SelectValue placeholder="Select route" />
                </SelectTrigger>
                <SelectContent>
                  {routes.map((route: Route) => (
                    <SelectItem 
                      key={route.id} 
                      value={route.id}
                      data-testid={`option-route-${route.id}`}
                    >
                      {route.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Departure City
              </Label>
              <Select 
                value={formData.departureCity} 
                onValueChange={(value) => handleInputChange('departureCity', value)}
                disabled={!selectedRoute}
              >
                <SelectTrigger data-testid="select-departure-city">
                  <SelectValue placeholder="Select departure city" />
                </SelectTrigger>
                <SelectContent>
                  {selectedRoute?.departureCities.map((city: string) => (
                    <SelectItem 
                      key={city} 
                      value={city}
                      data-testid={`option-departure-${city}`}
                    >
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Arrival City
              </Label>
              <Input
                type="text"
                value={formData.arrivalCity}
                readOnly
                placeholder="Select route first"
                className="bg-gray-50"
                data-testid="input-arrival-city"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Departure Date & Time
              </Label>
              <Input
                type="datetime-local"
                value={formData.departureDateTime}
                onChange={(e) => handleInputChange('departureDateTime', e.target.value)}
                required
                data-testid="input-departure-datetime"
              />
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Arrival Date & Time
              </Label>
              <Input
                type="datetime-local"
                value={formData.arrivalDateTime}
                onChange={(e) => handleInputChange('arrivalDateTime', e.target.value)}
                required
                data-testid="input-arrival-datetime"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Price (SAR)
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.priceSAR}
                onChange={(e) => handleInputChange('priceSAR', e.target.value)}
                required
                data-testid="input-price-sar"
              />
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Price (YER)
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.priceYER}
                onChange={(e) => handleInputChange('priceYER', e.target.value)}
                required
                data-testid="input-price-yer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Total Seats
              </Label>
              <Input
                type="number"
                min="20"
                max="60"
                value={formData.totalSeats}
                onChange={(e) => handleInputChange('totalSeats', e.target.value)}
                required
                data-testid="input-total-seats"
              />
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">
                Trip Status
              </Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => handleInputChange('status', value)}
              >
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available" data-testid="option-status-available">Available</SelectItem>
                  <SelectItem value="cancelled" data-testid="option-status-cancelled">Cancelled</SelectItem>
                  <SelectItem value="completed" data-testid="option-status-completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="submit" 
              className="flex-1 btn-primary-orange"
              disabled={tripMutation.isPending}
              data-testid="button-save-trip"
            >
              {tripMutation.isPending ? t('loading', language) : 'Save Trip'}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1"
              onClick={onClose}
              data-testid="button-cancel"
            >
              {t('cancel', language)}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
