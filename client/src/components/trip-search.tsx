import { useState } from 'react';
import { MapPin, Calendar, Search, Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import { useQuery } from '@tanstack/react-query';
import { t } from '@/lib/i18n';
import { type TripSearchParams, type City } from '@shared/schema';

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
  
  const [departureCityOpen, setDepartureCityOpen] = useState(false);
  const [arrivalCityOpen, setArrivalCityOpen] = useState(false);

  // Fetch cities from API
  const { data: cities = [] } = useQuery<City[]>({
    queryKey: ['/api/cities/active'],
  });

  const handleInputChange = (field: keyof TripSearchParams, value: string) => {
    setSearchForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCitySelect = (field: 'departureCity' | 'arrivalCity', cityId: string) => {
    setSearchForm(prev => ({
      ...prev,
      [field]: cityId,
    }));
    
    if (field === 'departureCity') {
      setDepartureCityOpen(false);
    } else {
      setArrivalCityOpen(false);
    }
  };

  const getSelectedCityName = (cityId: string) => {
    const city = cities.find(c => c.id === cityId);
    if (!city) return '';
    return language === 'ar' ? city.nameAr : city.name;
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
            <Popover open={departureCityOpen} onOpenChange={setDepartureCityOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={departureCityOpen}
                  className={`w-full justify-between ${isRTL ? 'text-right arabic-spacing' : ''}`}
                  data-testid="button-departure-city"
                >
                  <div className="flex items-center">
                    <MapPin className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'} text-gray-400`} />
                    <span className={getSelectedCityName(searchForm.departureCity || '') ? '' : 'text-gray-500'}>
                      {getSelectedCityName(searchForm.departureCity || '') || t('departureCity', language)}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder={t('searchCity', language)} />
                  <CommandEmpty>{t('noCityFound', language)}</CommandEmpty>
                  <CommandGroup>
                    {cities.map((city) => (
                      <CommandItem
                        key={city.id}
                        value={language === 'ar' ? city.nameAr : city.name}
                        onSelect={() => handleCitySelect('departureCity', city.id)}
                        data-testid={`option-departure-${city.id}`}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            searchForm.departureCity === city.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {language === 'ar' ? city.nameAr : city.name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {city.country}
                          </span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="md:col-span-1">
            <Label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'arabic-spacing text-right' : ''}`} data-testid="label-to">
              {t('to', language)}
            </Label>
            <Popover open={arrivalCityOpen} onOpenChange={setArrivalCityOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={arrivalCityOpen}
                  className={`w-full justify-between ${isRTL ? 'text-right arabic-spacing' : ''}`}
                  data-testid="button-arrival-city"
                >
                  <div className="flex items-center">
                    <MapPin className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'} text-gray-400`} />
                    <span className={getSelectedCityName(searchForm.arrivalCity || '') ? '' : 'text-gray-500'}>
                      {getSelectedCityName(searchForm.arrivalCity || '') || t('arrivalCity', language)}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder={t('searchCity', language)} />
                  <CommandEmpty>{t('noCityFound', language)}</CommandEmpty>
                  <CommandGroup>
                    {cities.map((city) => (
                      <CommandItem
                        key={city.id}
                        value={language === 'ar' ? city.nameAr : city.name}
                        onSelect={() => handleCitySelect('arrivalCity', city.id)}
                        data-testid={`option-arrival-${city.id}`}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            searchForm.arrivalCity === city.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {language === 'ar' ? city.nameAr : city.name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {city.country}
                          </span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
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