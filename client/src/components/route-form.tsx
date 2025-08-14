import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { apiRequest } from '@/lib/queryClient';
import { t } from '@/lib/i18n';

interface RouteFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const availableCities = [
  { value: 'sanaa', label: "Sana'a" },
  { value: 'aden', label: 'Aden' },
  { value: 'taiz', label: 'Taiz' },
  { value: 'hodeidah', label: 'Hodeidah' },
  { value: 'riyadh', label: 'Riyadh' },
  { value: 'jeddah', label: 'Jeddah' },
  { value: 'dammam', label: 'Dammam' },
  { value: 'mecca', label: 'Mecca' },
  { value: 'medina', label: 'Medina' },
];

export function RouteForm({ onClose, onSuccess }: RouteFormProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: '',
    departureCities: [] as string[],
    arrivalCity: '',
  });

  const routeMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', '/api/routes', data);
    },
    onSuccess: () => {
      toast({
        title: t('success', language),
        description: 'Route saved successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/routes'] });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: t('error', language),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleInputChange = (field: keyof typeof formData, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDepartureCityToggle = (cityValue: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      departureCities: checked
        ? [...prev.departureCities, cityValue]
        : prev.departureCities.filter(city => city !== cityValue),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: t('error', language),
        description: 'Route name is required',
        variant: 'destructive',
      });
      return;
    }

    if (formData.departureCities.length === 0) {
      toast({
        title: t('error', language),
        description: 'At least one departure city is required',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.arrivalCity) {
      toast({
        title: t('error', language),
        description: 'Arrival city is required',
        variant: 'destructive',
      });
      return;
    }

    if (formData.departureCities.includes(formData.arrivalCity)) {
      toast({
        title: t('error', language),
        description: 'Arrival city cannot be the same as departure city',
        variant: 'destructive',
      });
      return;
    }

    routeMutation.mutate(formData);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="route-form-modal">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            {t('addRoute', language)}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('routeName', language)}
            </Label>
            <Input
              type="text"
              placeholder="e.g., Sana'a to Aden Express"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
              data-testid="input-route-name"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('departureCities', language)}
            </Label>
            <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-3 space-y-2">
              {availableCities.map((city) => (
                <div key={city.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`departure-${city.value}`}
                    checked={formData.departureCities.includes(city.value)}
                    onCheckedChange={(checked) => 
                      handleDepartureCityToggle(city.value, checked as boolean)
                    }
                    data-testid={`checkbox-departure-${city.value}`}
                  />
                  <Label 
                    htmlFor={`departure-${city.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {city.label}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Select multiple departure cities for this route
            </p>
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('arrivalCitySelect', language)}
            </Label>
            <Select 
              value={formData.arrivalCity} 
              onValueChange={(value) => handleInputChange('arrivalCity', value)}
            >
              <SelectTrigger data-testid="select-arrival-city">
                <SelectValue placeholder={t('selectArrivalCity', language)} />
              </SelectTrigger>
              <SelectContent>
                {availableCities.map((city) => (
                  <SelectItem 
                    key={city.value} 
                    value={city.value}
                    data-testid={`option-arrival-${city.value}`}
                  >
                    {city.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="submit" 
              className="flex-1 btn-primary-orange"
              disabled={routeMutation.isPending}
              data-testid="button-save-route"
            >
              {routeMutation.isPending ? t('loading', language) : t('saveRoute', language)}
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
