import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, LogIn, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { t } from '@/lib/i18n';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

const signupSchema = z.object({
  firstName: z.string().min(2, 'يجب أن يكون الاسم الأول على الأقل حرفين'),
  lastName: z.string().min(2, 'يجب أن يكون اسم العائلة على الأقل حرفين'),
  email: z.string().email('يرجى إدخال بريد إلكتروني صحيح'),
  phone: z.string().min(10, 'يرجى إدخال رقم هاتف صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون على الأقل 6 أحرف'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "كلمتا المرور غير متطابقتين",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function Signup() {
  const { language, isRTL } = useLanguage();
  const { toast } = useToast();
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('error') === 'signup_failed') {
      setAuthError(true);
    }
  }, []);

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    }
  });

  const signupMutation = useMutation({
    mutationFn: (data: SignupFormData) => apiRequest('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
      })
    }),
    onSuccess: () => {
      toast({
        title: language === 'ar' ? 'تم إنشاء الحساب بنجاح' : 'Account Created Successfully',
        description: language === 'ar' ? 'يمكنك الآن تسجيل الدخول بحسابك الجديد' : 'You can now sign in with your new account',
      });
      // Redirect to login or auto-login
      window.location.href = '/login';
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ في إنشاء الحساب' : 'Account Creation Failed',
        description: language === 'ar' ? 'فشل في إنشاء الحساب. يرجى المحاولة مرة أخرى.' : 'Failed to create account. Please try again.',
      });
    }
  });

  const handleReplitLogin = () => {
    setAuthError(false);
    window.location.href = '/api/login';
  };

  const handleBackToHome = () => {
    window.location.href = '/';
  };

  const handleGoToLogin = () => {
    window.location.href = '/login';
  };

  const onSubmit = (data: SignupFormData) => {
    signupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-blue-light to-white p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-primary-orange rounded-full flex items-center justify-center">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <CardTitle className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'إنشاء حساب جديد' : 'Create New Account'}
            </CardTitle>
            <CardDescription className={`text-gray-600 ${isRTL ? 'arabic-spacing text-right' : ''}`}>
              {language === 'ar' 
                ? 'أنشئ حسابك للاستمتاع بحجز الحافلات بسهولة' 
                : 'Create your account to enjoy easy bus booking'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {authError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p className={`text-red-600 text-sm ${isRTL ? 'arabic-spacing' : ''}`}>
                  {language === 'ar' 
                    ? 'فشل في إنشاء الحساب. يرجى المحاولة مرة أخرى.' 
                    : 'Account creation failed. Please try again.'
                  }
                </p>
              </div>
            )}

            {/* Replit Login Option */}
            <div className="space-y-4">
              <Button 
                onClick={handleReplitLogin}
                className={`w-full btn-primary-orange text-white py-3 text-lg ${isRTL ? 'arabic-spacing' : ''}`}
                data-testid="button-replit-signup"
              >
                <LogIn className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إنشاء حساب بـ Replit' : 'Sign up with Replit'}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">
                    {language === 'ar' ? 'أو' : 'OR'}
                  </span>
                </div>
              </div>
            </div>

            {/* Manual Registration Form */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                          {language === 'ar' ? 'الاسم الأول' : 'First Name'}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={language === 'ar' ? 'أحمد' : 'Ahmed'}
                            className={isRTL ? 'text-right arabic-spacing' : ''}
                            data-testid="input-first-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                          {language === 'ar' ? 'اسم العائلة' : 'Last Name'}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={language === 'ar' ? 'محمد' : 'Mohammed'}
                            className={isRTL ? 'text-right arabic-spacing' : ''}
                            data-testid="input-last-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                        {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="example@email.com"
                          className={isRTL ? 'text-right' : ''}
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                        {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder={language === 'ar' ? '+967771234567' : '+966501234567'}
                          className={isRTL ? 'text-right' : ''}
                          data-testid="input-phone"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                        {language === 'ar' ? 'كلمة المرور' : 'Password'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder={language === 'ar' ? 'كلمة المرور' : 'Password'}
                          className={isRTL ? 'text-right' : ''}
                          data-testid="input-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={isRTL ? 'arabic-spacing' : ''}>
                        {language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder={language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                          className={isRTL ? 'text-right' : ''}
                          data-testid="input-confirm-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={signupMutation.isPending}
                  className={`w-full bg-primary-blue hover:bg-primary-blue/90 text-white py-3 ${isRTL ? 'arabic-spacing' : ''}`}
                  data-testid="button-create-account"
                >
                  {signupMutation.isPending ? (
                    <span className={isRTL ? 'arabic-spacing' : ''}>
                      {language === 'ar' ? 'جاري إنشاء الحساب...' : 'Creating Account...'}
                    </span>
                  ) : (
                    <>
                      <UserPlus className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      <span className={isRTL ? 'arabic-spacing' : ''}>
                        {language === 'ar' ? 'إنشاء الحساب' : 'Create Account'}
                      </span>
                    </>
                  )}
                </Button>
              </form>
            </Form>
            
            <div className="text-center space-y-4">
              <div className={`flex ${isRTL ? 'flex-row-reverse' : ''} items-center justify-center gap-2 text-sm text-gray-600`}>
                <span className={isRTL ? 'arabic-spacing' : ''}>
                  {language === 'ar' ? 'لديك حساب بالفعل؟' : 'Already have an account?'}
                </span>
                <Button 
                  variant="link" 
                  onClick={handleGoToLogin}
                  className={`text-primary-blue hover:text-primary-blue/80 p-0 h-auto ${isRTL ? 'arabic-spacing' : ''}`}
                  data-testid="link-login"
                >
                  {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
                </Button>
              </div>
              
              <Button 
                variant="ghost" 
                onClick={handleBackToHome}
                className={`text-gray-600 hover:text-gray-800 ${isRTL ? 'arabic-spacing' : ''}`}
                data-testid="button-back-home"
              >
                <ArrowLeft className={`w-4 h-4 ${isRTL ? 'ml-2 rtl-flip' : 'mr-2'}`} />
                {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}