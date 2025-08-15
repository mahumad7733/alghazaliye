import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Key, User, Shield } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';

export function AdminLoginInfo() {
  const { language, isRTL } = useLanguage();

  return (
    <Card className={`mb-6 border-blue-200 bg-blue-50 ${isRTL ? 'text-right' : ''}`}>
      <CardHeader>
        <CardTitle className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-2 text-blue-800`}>
          <Shield className="w-5 h-5" />
          <span className={isRTL ? 'arabic-spacing' : ''}>
            {language === 'ar' ? 'معلومات تسجيل دخول المدير' : 'Admin Login Information'}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-3`}>
          <User className="w-5 h-5 text-blue-600" />
          <div className={isRTL ? 'text-right' : ''}>
            <p className={`font-semibold text-blue-800 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'اسم المستخدم:' : 'Username:'}
            </p>
            <Badge variant="secondary" className="font-mono">
              admin@busgo.com
            </Badge>
          </div>
        </div>
        
        <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} gap-3`}>
          <Key className="w-5 h-5 text-blue-600" />
          <div className={isRTL ? 'text-right' : ''}>
            <p className={`font-semibold text-blue-800 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'كلمة المرور:' : 'Password:'}
            </p>
            <Badge variant="secondary" className="font-mono">
              admin123
            </Badge>
          </div>
        </div>
        
        <div className={`p-3 bg-blue-100 rounded-lg ${isRTL ? 'text-right' : ''}`}>
          <p className={`text-sm text-blue-700 ${isRTL ? 'arabic-spacing' : ''}`}>
            {language === 'ar' 
              ? 'هذه المعلومات للعرض التوضيحي فقط. في البيئة الحقيقية، يجب استخدام مصادقة آمنة.'
              : 'This information is for demonstration purposes only. In a real environment, secure authentication should be used.'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}