import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { LogIn, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Login() {
  const { language, isRTL } = useLanguage();
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('error') === 'auth_failed') {
      setAuthError(true);
    }
  }, []);

  const handleLogin = () => {
    setAuthError(false);
    window.location.href = '/api/login';
  };

  const handleBackToHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-blue-light to-white p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-primary-orange rounded-full flex items-center justify-center">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <CardTitle className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
            </CardTitle>
            <CardDescription className={`text-gray-600 ${isRTL ? 'arabic-spacing text-right' : ''}`}>
              {language === 'ar' 
                ? 'سجل دخولك للوصول إلى منصة حجز الحافلات' 
                : 'Sign in to access the bus booking platform'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {authError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p className={`text-red-600 text-sm ${isRTL ? 'arabic-spacing' : ''}`}>
                  {language === 'ar' 
                    ? 'فشل في تسجيل الدخول. يرجى المحاولة مرة أخرى.' 
                    : 'Authentication failed. Please try again.'
                  }
                </p>
              </div>
            )}
            
            <Button 
              onClick={handleLogin}
              className={`w-full btn-primary-orange text-white py-3 text-lg ${isRTL ? 'arabic-spacing' : ''}`}
              data-testid="button-replit-login"
            >
              <LogIn className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {language === 'ar' ? 'تسجيل الدخول بحساب Replit' : 'Sign in with Replit'}
            </Button>
            
            <div className="text-center">
              <Button 
                variant="ghost" 
                onClick={handleBackToHome}
                className={`text-gray-600 hover:text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}
                data-testid="button-back-home"
              >
                {isRTL ? (
                  <>
                    <ArrowRight className="w-4 h-4 ml-2" />
                    {language === 'ar' ? 'العودة للصفحة الرئيسية' : 'Back to Home'}
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'العودة للصفحة الرئيسية' : 'Back to Home'}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}