import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bus, MapPin, Clock, Shield, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Landing() {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <Bus className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">BusGo</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => window.location.href = '/signup'} variant="outline" size="lg" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                إنشاء حساب
              </Button>
              <Button onClick={() => window.location.href = '/login'} size="lg" className="bg-blue-600 hover:bg-blue-700">
                تسجيل الدخول
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Error Alert */}
        {authError && (
          <div className="mb-8 max-w-md mx-auto">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                فشل في تسجيل الدخول. يرجى المحاولة مرة أخرى.
              </AlertDescription>
            </Alert>
          </div>
        )}

        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            منصة حجز الحافلات الرائدة
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            احجز تذكرة حافلتك بسهولة وأمان. نقدم خدمات النقل بين المدن في اليمن والمملكة العربية السعودية
          </p>
          <Button onClick={handleLogin} size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
            ابدأ الحجز الآن
          </Button>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl font-semibold">وجهات متعددة</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                نغطي جميع المدن الرئيسية في اليمن والمملكة العربية السعودية
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-xl font-semibold">حجز سريع</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                احجز تذكرتك في دقائق معدودة مع واجهة سهلة الاستخدام
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <CardTitle className="text-xl font-semibold">دفع آمن</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                نظام دفع محمي ومشفر لضمان أمان معاملاتك المالية
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-white rounded-lg shadow-lg p-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            جاهز للسفر؟
          </h3>
          <p className="text-lg text-gray-600 mb-8">
            انضم إلى آلاف المسافرين الذين يثقون في خدماتنا
          </p>
          <Button onClick={handleLogin} size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
            دخول لوحة التحكم
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Bus className="h-6 w-6" />
            <span className="text-lg font-semibold">BusGo</span>
          </div>
          <p className="text-gray-400">
            © 2025 BusGo. جميع الحقوق محفوظة.
          </p>
        </div>
      </footer>
    </div>
  );
}