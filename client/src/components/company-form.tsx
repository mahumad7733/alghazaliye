import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { apiRequest } from '@/lib/queryClient';
import { t } from '@/lib/i18n';

interface CompanyFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function CompanyForm({ onClose, onSuccess }: CompanyFormProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    logo: '',
  });

  const companyMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', '/api/companies', data);
    },
    onSuccess: () => {
      toast({
        title: t('success', language),
        description: 'Company saved successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/companies'] });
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

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: t('error', language),
        description: 'Company name is required',
        variant: 'destructive',
      });
      return;
    }

    companyMutation.mutate(formData);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="company-form-modal">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            {t('addCompany', language)}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('companyName', language)}
            </Label>
            <Input
              type="text"
              placeholder="Enter company name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
              data-testid="input-company-name"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('companyLogo', language)}
            </Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600" data-testid="logo-upload-text">
                {t('clickToUploadLogo', language)}
              </p>
              <Input
                type="file"
                accept="image/*"
                className="hidden"
                data-testid="input-logo-file"
              />
            </div>
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {t('description', language)} (Optional)
            </Label>
            <Textarea
              placeholder="Company description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              data-testid="textarea-description"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="submit" 
              className="flex-1 btn-primary-orange"
              disabled={companyMutation.isPending}
              data-testid="button-save-company"
            >
              {companyMutation.isPending ? t('loading', language) : t('saveCompany', language)}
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
