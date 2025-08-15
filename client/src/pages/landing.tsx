import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { t } from "@/lib/i18n";
import { Bus, MapPin, Clock, Shield, Star, Users } from "lucide-react";

export default function Landing() {
  const { language, isRTL } = useLanguage();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: Bus,
      titleAr: "حجز سهل وسريع",
      titleEn: "Easy & Quick Booking",
      descriptionAr: "احجز تذكرتك في دقائق معدودة مع واجهة بسيطة وسهلة الاستخدام",
      descriptionEn: "Book your ticket in minutes with our simple and user-friendly interface",
    },
    {
      icon: MapPin,
      titleAr: "رحلات شاملة",
      titleEn: "Comprehensive Routes",
      descriptionAr: "نوفر رحلات بين المدن الرئيسية في اليمن والمملكة العربية السعودية",
      descriptionEn: "We provide trips between major cities in Yemen and Saudi Arabia",
    },
    {
      icon: Clock,
      titleAr: "مواعيد منتظمة",
      titleEn: "Regular Schedules",
      descriptionAr: "رحلات يومية منتظمة مع مواعيد دقيقة ومرونة في الاختيار",
      descriptionEn: "Regular daily trips with precise timings and flexible choices",
    },
    {
      icon: Shield,
      titleAr: "أمان وموثوقية",
      titleEn: "Safety & Reliability",
      descriptionAr: "نضمن لك رحلة آمنة ومريحة مع أفضل شركات النقل المرخصة",
      descriptionEn: "We ensure a safe and comfortable journey with the best licensed transport companies",
    },
  ];

  return (
    <div className={`min-h-screen ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-4 py-24 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                {language === "ar" ? "مرحباً بك في بس جو" : "Welcome to BusGo"}
              </h1>
              <p className="text-xl md:text-2xl text-blue-100">
                {language === "ar" 
                  ? "منصتك الأولى لحجز تذاكر الحافلات بين اليمن والسعودية"
                  : "Your premier platform for booking bus tickets between Yemen and Saudi Arabia"
                }
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={handleLogin}
                className="text-lg px-8 py-3"
                data-testid="login-button"
              >
                <Users className="mr-2 h-5 w-5" />
{language === "ar" ? "تسجيل الدخول" : "Sign In"}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-6 text-center">
                  <Star className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
                  <div className="text-3xl font-bold mb-2">50+</div>
                  <div className="text-blue-100">
                    {language === "ar" ? "رحلة يومياً" : "Daily Trips"}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-6 text-center">
                  <MapPin className="h-12 w-12 mx-auto mb-4 text-green-400" />
                  <div className="text-3xl font-bold mb-2">20+</div>
                  <div className="text-blue-100">
                    {language === "ar" ? "مدينة" : "Cities"}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-6 text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 text-purple-400" />
                  <div className="text-3xl font-bold mb-2">10k+</div>
                  <div className="text-blue-100">
                    {language === "ar" ? "عميل راضٍ" : "Happy Customers"}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              {language === "ar" ? "لماذا تختار بس جو؟" : "Why Choose BusGo?"}
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {language === "ar"
                ? "نقدم لك أفضل تجربة حجز مع خدمات متميزة وأسعار تنافسية"
                : "We provide you with the best booking experience with excellent services and competitive prices"
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <CardTitle className="text-xl">
                    {language === "ar" ? feature.titleAr : feature.titleEn}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    {language === "ar" ? feature.descriptionAr : feature.descriptionEn}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl font-bold">
              {language === "ar" ? "جاهز لبدء رحلتك؟" : "Ready to Start Your Journey?"}
            </h2>
            <p className="text-xl opacity-90">
              {language === "ar"
                ? "انضم إلى آلاف العملاء الذين يثقون في خدماتنا للسفر الآمن والمريح"
                : "Join thousands of customers who trust our services for safe and comfortable travel"
              }
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={handleLogin}
              className="text-lg px-8 py-3"
              data-testid="cta-login-button"
            >
              <Users className="mr-2 h-5 w-5" />
{language === "ar" ? "ابدأ الآن" : "Get Started"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}