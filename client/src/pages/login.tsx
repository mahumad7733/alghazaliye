import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Bus, User, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { useEffect } from 'react';

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation('/admin');
    }
  }, [isAuthenticated, setLocation]);

  const handleReplitLogin = () => {
    window.location.href = '/api/login';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-6">
            <Bus className="h-12 w-12 text-blue-600 ml-3" />
            <h1 className="text-3xl font-bold text-gray-900">BusGo</h1>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            تسجيل الدخول إلى لوحة التحكم
          </h2>
          <p className="text-gray-600">
            أدخل بياناتك للوصول إلى نظام إدارة الحافلات
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-center">دخول المدير</CardTitle>
            <CardDescription className="text-center">
              استخدم حساب Replit للدخول إلى لوحة التحكم
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Demo Login Info */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">معلومات تجريبية:</h3>
              <p className="text-blue-800 text-sm mb-1">
                <strong>البريد الإلكتروني:</strong> rt738155rr@gmail.com
              </p>
              <p className="text-blue-800 text-sm mb-1">
                <strong>الدور:</strong> مدير النظام
              </p>
              <p className="text-blue-800 text-sm">
                <strong>الصلاحيات:</strong> إدارة كاملة للنظام
              </p>
            </div>

            {/* Traditional Login Form (For Display) */}
            <div className="space-y-4 opacity-50">
              <div>
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <User className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@busgo.com"
                    className="pr-10"
                    disabled
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pr-10"
                    disabled
                  />
                </div>
              </div>
              <Button className="w-full" disabled>
                <ArrowRight className="ml-2 h-4 w-4" />
                دخول تقليدي (غير متاح)
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">أو</span>
              </div>
            </div>

            {/* Replit OAuth Login */}
            <Button 
              onClick={handleReplitLogin}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              size="lg"
            >
              <img 
                src="https://replit.com/public/images/logo-small.png" 
                alt="Replit" 
                className="w-4 h-4 ml-2" 
              />
              الدخول باستخدام Replit
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                سيتم توجيهك إلى صفحة Replit لتأكيد الدخول الآمن
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            © 2025 BusGo. نظام إدارة النقل الذكي
          </p>
        </div>
      </div>
    </div>
  );
}