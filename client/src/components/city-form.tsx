import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useLanguage } from '@/hooks/use-language';
import { insertCitySchema, type InsertCity } from '@shared/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Globe } from 'lucide-react';

interface CityFormProps {
  isOpen: boolean;
  onClose: () => void;
  editCity?: InsertCity & { id: string };
}

export function CityForm({ isOpen, onClose, editCity }: CityFormProps) {
  const { language, isRTL } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertCity>({
    resolver: zodResolver(insertCitySchema),
    defaultValues: {
      name: editCity?.name || '',
      nameAr: editCity?.nameAr || '',
      country: editCity?.country || 'YE',
      isActive: editCity?.isActive ?? true,
    },
  });

  const createCityMutation = useMutation({
    mutationFn: async (data: InsertCity) => {
      const url = editCity ? `/api/cities/${editCity.id}` : '/api/cities';
      const method = editCity ? 'PUT' : 'POST';
      
      if (editCity) {
        const response = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        return response.json();
      } else {
        return await apiRequest(url, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cities'] });
      toast({
        title: language === 'ar' ? 'تم بنجاح' : 'Success',
        description: language === 'ar' 
          ? (editCity ? 'تم تحديث المدينة بنجاح' : 'تم إضافة المدينة بنجاح')
          : (editCity ? 'City updated successfully' : 'City added successfully'),
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message || (language === 'ar' ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred'),
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: InsertCity) => {
    createCityMutation.mutate(data);
  };

  const countries = [
    { value: 'YE', label: language === 'ar' ? 'اليمن' : 'Yemen' },
    { value: 'SA', label: language === 'ar' ? 'السعودية' : 'Saudi Arabia' },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`sm:max-w-[500px] ${isRTL ? 'text-right' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
        <DialogHeader>
          <DialogTitle className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2 ${isRTL ? 'arabic-spacing' : ''}`}>
            <MapPin className="w-5 h-5 text-blue-600" />
            {editCity 
              ? (language === 'ar' ? 'تعديل المدينة' : 'Edit City')
              : (language === 'ar' ? 'إضافة مدينة جديدة' : 'Add New City')
            }
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {/* English Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                      {language === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={language === 'ar' ? 'مثال: Riyadh' : 'e.g., Riyadh'}
                        className={isRTL ? 'text-right' : ''}
                        data-testid="input-city-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Arabic Name */}
              <FormField
                control={form.control}
                name="nameAr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                      {language === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={language === 'ar' ? 'مثال: الرياض' : 'e.g., الرياض'}
                        className={`${isRTL ? 'text-right' : ''} arabic-spacing`}
                        data-testid="input-city-name-ar"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Country */}
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse arabic-spacing' : ''}`}>
                      <Globe className="w-4 h-4" />
                      {language === 'ar' ? 'البلد' : 'Country'}
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={isRTL ? 'text-right' : ''} data-testid="select-country">
                          <SelectValue 
                            placeholder={language === 'ar' ? 'اختر البلد' : 'Select country'} 
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country.value} value={country.value}>
                            <span className={isRTL ? 'arabic-spacing' : ''}>{country.label}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Active Status */}
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className={`flex ${isRTL ? 'flex-row-reverse' : 'flex-row'} items-center justify-between rounded-lg border p-4`}>
                    <div className={`space-y-0.5 ${isRTL ? 'text-right' : ''}`}>
                      <FormLabel className={`text-base ${isRTL ? 'arabic-spacing' : ''}`}>
                        {language === 'ar' ? 'المدينة نشطة' : 'Active City'}
                      </FormLabel>
                      <div className={`text-sm text-muted-foreground ${isRTL ? 'arabic-spacing' : ''}`}>
                        {language === 'ar' 
                          ? 'تفعيل هذا الخيار لإظهار المدينة في قائمة المدن المتاحة'
                          : 'Enable this to show the city in available cities list'
                        }
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-city-active"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className={isRTL ? 'flex-row-reverse' : ''}>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                data-testid="button-cancel"
                className={isRTL ? 'arabic-spacing' : ''}
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button
                type="submit"
                disabled={createCityMutation.isPending}
                className={`btn-primary-blue ${isRTL ? 'arabic-spacing' : ''}`}
                data-testid="button-save-city"
              >
                {createCityMutation.isPending
                  ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...')
                  : editCity
                    ? (language === 'ar' ? 'تحديث' : 'Update')
                    : (language === 'ar' ? 'إضافة' : 'Add')
                }
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}