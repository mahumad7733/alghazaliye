import { useState } from 'react';
import { MapPin, Calendar, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { type TripSearchParams } from '@shared/schema';

interface TripSearchProps {
  onSearch: (params: TripSearchParams) => void;
}

export function TripSearch({ onSearch }: TripSearchProps) {
  const { language, isRTL } = useLanguage();
  const [searchForm, setSearchForm] = useState<TripSearchParams>({
    departureCity: '',
    arrivalCity: '',
    departureDate: '',
  });

  const handleInputChange = (field: keyof TripSearchParams, value: string) => {
    setSearchForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchForm);
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-6 max-w-4xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-1">
            <Label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'arabic-spacing text-right' : ''}`} data-testid="label-from">
              {t('from', language)}
            </Label>
            <div className="relative">
              <Input
                type="text"
                placeholder={t('departureCity', language)}
                value={searchForm.departureCity || ''}
                onChange={(e) => handleInputChange('departureCity', e.target.value)}
                className={`${isRTL ? 'pr-10 text-right arabic-spacing' : 'pl-10'}`}
                data-testid="input-departure-city"
              />
              <MapPin className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
            </div>
          </div>
          
          <div className="md:col-span-1">
            <Label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'arabic-spacing text-right' : ''}`} data-testid="label-to">
              {t('to', language)}
            </Label>
            <div className="relative">
              <Input
                type="text"
                placeholder={t('arrivalCity', language)}
                value={searchForm.arrivalCity || ''}
                onChange={(e) => handleInputChange('arrivalCity', e.target.value)}
                className={`${isRTL ? 'pr-10 text-right arabic-spacing' : 'pl-10'}`}
                data-testid="input-arrival-city"
              />
              <MapPin className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
            </div>
          </div>
          
          <div className="md:col-span-1">
            <Label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'arabic-spacing text-right' : ''}`} data-testid="label-date">
              {t('departureDate', language)}
            </Label>
            <div className="relative">
              <Input
                type="date"
                value={searchForm.departureDate || ''}
                onChange={(e) => handleInputChange('departureDate', e.target.value)}
                className={`${isRTL ? 'pr-10 text-right' : 'pl-10'}`}
                data-testid="input-departure-date"
              />
              <Calendar className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
            </div>
          </div>
          
          <div className="md:col-span-1 flex items-end">
            <Button type="submit" className={`w-full btn-primary-orange ${isRTL ? 'arabic-spacing' : ''}`} data-testid="button-search">
              <Search className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {t('searchTrips', language)}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}