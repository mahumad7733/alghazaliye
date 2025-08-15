import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { type Company } from '@shared/schema';

const companySchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  description: z.string().optional(),
  logo: z.string().url('Invalid URL').optional().or(z.literal('')),
});

type CompanyFormData = z.infer<typeof companySchema>;

interface CompanyFormProps {
  company?: Company;
  isOpen: boolean;
  onClose: () => void;
}

export function CompanyForm({ company, isOpen, onClose }: CompanyFormProps) {
  const { language, isRTL } = useLanguage();
  const queryClient = useQueryClient();

  const form = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      description: company?.description || '',
      logo: company?.logo || '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: CompanyFormData) => {
      const url = company ? `/api/companies/${company.id}` : '/api/companies';
      const method = company ? 'PUT' : 'POST';
      
      return await apiRequest(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/companies'] });
      handleClose();
    },
  });

  const handleSubmit = (data: CompanyFormData) => {
    mutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`max-w-md ${isRTL ? 'rtl' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="company-form-title">
            {company ? t('editCompany', language) : t('addCompany', language)}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-company-name">
              {t('companyName', language)} *
            </Label>
            <Input
              {...form.register('name')}
              className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
              placeholder={t('enterCompanyName', language)}
              data-testid="input-company-name"
            />
            {form.formState.errors.name && (
              <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-company-description">
              {t('description', language)}
            </Label>
            <Textarea
              {...form.register('description')}
              className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
              placeholder={t('enterDescription', language)}
              rows={3}
              data-testid="input-company-description"
            />
          </div>

          <div>
            <Label className={`${isRTL ? 'text-right arabic-spacing' : ''}`} data-testid="label-company-logo">
              {t('logoUrl', language)}
            </Label>
            <Input
              {...form.register('logo')}
              type="url"
              className={`${isRTL ? 'text-right arabic-spacing' : ''}`}
              placeholder={t('enterLogoUrl', language)}
              data-testid="input-company-logo"
            />
            {form.formState.errors.logo && (
              <p className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                {form.formState.errors.logo.message}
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
               company ? t('updateCompany', language) : t('createCompany', language)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}