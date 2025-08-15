import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { z } from 'zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { type Route, type Company } from '@shared/schema';

const routeSchema = z.object({
  companyId: z.string().min(1, 'Company is required'),
  departureCities: z.array(z.string()).min(1, 'At least one departure city is required'),
  arrivalCity: z.string().min(1, 'Arrival city is required'),
});

type RouteFormData = z.infer<typeof routeSchema>;

interface RouteFormProps {
  route?: Route;
  isOpen: boolean;
  onClose: () => void;
}

const CITIES = [
  'صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'المخا', 'زبيد',
  'الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الطائف', 'أبها', 'جازان'
];

export function RouteForm({ route, isOpen, onClose }: RouteFormProps) {
  const { language, isRTL } = useLanguage();
  const queryClient = useQueryClient();

  const { data: companies } = useQuery({
    queryKey: ['/api/companies'],
  });

  const form = useForm<RouteFormData>({
    resolver: zodResolver(routeSchema),
    defaultValues: {
      companyId: route?.companyId || '',
      departureCities: route?.departureCities || [],
      arrivalCity: route?.arrivalCity || '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RouteFormData) => {
      const url = route ? `/api/routes/${route.id}` : '/api/routes';
      const method = route ? 'PUT' : 'POST';
      
      return await apiRequest(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/routes'] });
      handleClose();
    },
  });

  const handleSubmit = (data: RouteFormData) => {
    mutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDepartureCityToggle = (city: string) => {
    const currentCities = form.getValues('departureCities') || [];
    const newCities = currentCities.includes(city)
      ? currentCities.filter(c => c !== city)
      : [...currentCities, city];
    form.setValue('departureCities', newCities);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`max-w-lg ${isRTL ? 'rtl' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="route-form-title">
            {route ? t('editRoute', language) : t('addRoute', language)}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-company">
              {t('company', language)} *
            </Label>
            <Select
              value={form.watch('companyId')}
              onValueChange={(value) => form.setValue('companyId', value)}
            >
              <SelectTrigger className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="select-company">
                <SelectValue placeholder={t('selectCompany', language)} />
              </SelectTrigger>
              <SelectContent>
                {(companies as Company[] || []).map((company: Company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.companyId && (
              <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {form.formState.errors.companyId.message}
              </p>
            )}
          </div>

          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-departure-cities">
              {t('departureCities', language)} *
            </Label>
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto border rounded p-2">
              {CITIES.map((city) => (
                <label
                  key={city}
                  className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded`}
                  data-testid={`checkbox-departure-${city}`}
                >
                  <input
                    type="checkbox"
                    checked={(form.watch('departureCities') || []).includes(city)}
                    onChange={() => handleDepartureCityToggle(city)}
                    className="w-4 h-4"
                  />
                  <span className={`text-sm ${isRTL ? 'arabic-spacing' : ''}`}>{city}</span>
                </label>
              ))}
            </div>
            {form.formState.errors.departureCities && (
              <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {form.formState.errors.departureCities.message}
              </p>
            )}
          </div>

          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-arrival-city">
              {t('arrivalCity', language)} *
            </Label>
            <Select
              value={form.watch('arrivalCity')}
              onValueChange={(value) => form.setValue('arrivalCity', value)}
            >
              <SelectTrigger className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="select-arrival-city">
                <SelectValue placeholder={t('selectArrivalCity', language)} />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.arrivalCity && (
              <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {form.formState.errors.arrivalCity.message}
              </p>
            )}
          </div>

          <DialogFooter className={isRTL ? 'flex-row-reverse' : ''}>
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className={isRTL ? 'arabic-spacing' : ''}
              data-testid="button-cancel"
            >
              {t('cancel', language)}
            </Button>
            <Button 
              type="submit" 
              className={`btn-primary-orange ${isRTL ? 'arabic-spacing' : ''}`}
              disabled={mutation.isPending}
              data-testid="button-save"
            >
              {mutation.isPending ? t('saving', language) : 
               route ? t('updateRoute', language) : t('createRoute', language)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}