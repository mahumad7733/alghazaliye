import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { LogIn, ArrowRight, ArrowLeft, User } from 'lucide-react';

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

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">
                  {language === 'ar' ? 'أو للمدير' : 'OR Admin'}
                </span>
              </div>
            </div>

            {/* Admin Login Form */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const username = formData.get('username') as string;
              const password = formData.get('password') as string;
              
              try {
                const response = await fetch('/api/auth/simple-login', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ username, password }),
                });

                if (response.ok) {
                  // Successful login, redirect to admin panel
                  window.location.href = '/admin';
                } else {
                  // Failed login, show error
                  setAuthError(true);
                }
              } catch (error) {
                console.error('Login error:', error);
                setAuthError(true);
              }
            }} className="space-y-4">
              <div>
                <label className={`block text-sm font-medium text-gray-700 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                  {language === 'ar' ? 'اسم المستخدم' : 'Username'}
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="admin"
                  className={`mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-blue focus:border-primary-blue ${isRTL ? 'text-right arabic-spacing' : ''}`}
                  data-testid="input-admin-username"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium text-gray-700 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                  {language === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="admin"
                  className={`mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-blue focus:border-primary-blue ${isRTL ? 'text-right arabic-spacing' : ''}`}
                  data-testid="input-admin-password"
                />
              </div>
              <Button
                type="submit"
                className={`w-full bg-primary-blue hover:bg-primary-blue/90 text-white py-2 ${isRTL ? 'arabic-spacing' : ''}`}
                data-testid="button-admin-login"
              >
                <User className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'دخول المدير' : 'Admin Login'}
              </Button>
            </form>
            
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