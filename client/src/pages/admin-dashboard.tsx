import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Building, 
  Route, 
  Bus, 
  TicketIcon, 
  BarChart3, 
  Bell, 
  UserCircle,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  MapPin,
  User,
  LogOut,
  Menu,
  X,
  DollarSign,
  Calendar,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { CompanyForm } from '@/components/company-form';
import { RouteForm } from '@/components/route-form';
import { TripForm } from '@/components/trip-form';
import { CityForm } from '@/components/city-form';

import { t } from '@/lib/i18n';
import { type Trip, type Company, type City, type Booking, type DashboardStats } from '@shared/schema';
import UsersManagement from '@/pages/users-management';

export default function AdminDashboard() {
  const { language, isRTL } = useLanguage();
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [showTripForm, setShowTripForm] = useState(false);
  const [showCityForm, setShowCityForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start closed on mobile

  // Force RTL direction for admin dashboard when Arabic is selected
  useEffect(() => {
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
      document.body.classList.add('rtl');
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'en';
      document.body.classList.remove('rtl');
    }
  }, [language]);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/stats'],
  });

  const { data: trips = [] } = useQuery<Trip[]>({
    queryKey: ['/api/trips'],
  });

  const { data: companies = [] } = useQuery<Company[]>({
    queryKey: ['/api/companies'],
  });

  const { data: bookings = [] } = useQuery<Booking[]>({
    queryKey: ['/api/bookings'],
  });

  const { data: cities = [] } = useQuery<City[]>({
    queryKey: ['/api/cities'],
  });

  const navItems = [
    {
      id: 'dashboard',
      label: language === 'ar' ? 'لوحة التحكم' : 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'companies',
      label: language === 'ar' ? 'الشركات' : 'Companies',
      icon: Building,
    },
    {
      id: 'routes',
      label: language === 'ar' ? 'المسارات' : 'Routes',
      icon: Route,
    },
    {
      id: 'trips',
      label: language === 'ar' ? 'الرحلات' : 'Trips',
      icon: Bus,
    },
    {
      id: 'bookings',
      label: language === 'ar' ? 'الحجوزات' : 'Bookings',
      icon: TicketIcon,
    },
    {
      id: 'cities',
      label: language === 'ar' ? 'المدن' : 'Cities',
      icon: MapPin,
    },
    {
      id: 'users',
      label: language === 'ar' ? 'المستخدمين' : 'Users',
      icon: User,
    },
  ];

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Handle sidebar visibility on window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true); // Always open on desktop
      } else {
        setSidebarOpen(false); // Always closed on mobile
      }
    };

    // Set initial state
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderStatsCards = () => {
    if (statsLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gray-300 rounded w-20"></div>
                <div className="h-4 w-4 bg-gray-300 rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-300 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-24"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'الرحلات المتاحة' : 'Available Trips'}
            </CardTitle>
            <Bus className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats?.availableTrips || 0}</div>
            <p className={`text-xs text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'رحلة متاحة للحجز' : 'trips ready for booking'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'إجمالي الحجوزات' : 'Total Bookings'}
            </CardTitle>
            <TicketIcon className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.totalBookings || 0}</div>
            <p className={`text-xs text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'حجز مؤكد' : 'confirmed bookings'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'الإيرادات (ريال)' : 'Revenue (SAR)'}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatPrice((stats?.totalRevenue as any)?.SAR || 0, 'SAR')}
            </div>
            <p className={`text-xs text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'إجمالي الإيرادات' : 'total revenue'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'الإيرادات (ريال يمني)' : 'Revenue (YER)'}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatPrice((stats?.totalRevenue as any)?.YER || 0, 'YER')}
            </div>
            <p className={`text-xs text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' ? 'إجمالي الإيرادات' : 'total revenue'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderDashboardContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {renderStatsCards()}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Trips */}
              <Card>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isRTL ? 'arabic-spacing flex-row-reverse' : ''}`}>
                    <Bus className="h-5 w-5" />
                    {language === 'ar' ? 'الرحلات الأخيرة' : 'Recent Trips'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {trips.slice(0, 5).map((trip) => (
                      <div key={trip.id} className={`flex items-center justify-between p-3 border rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <div className={isRTL ? 'text-right' : ''}>
                          <p className={`font-medium ${isRTL ? 'arabic-spacing' : ''}`}>
                            {isRTL ? `${trip.arrivalCity} ← ${trip.departureCity}` : `${trip.departureCity} → ${trip.arrivalCity}`}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(trip.departureDateTime).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                          </p>
                        </div>
                        <Badge variant={trip.status === 'available' ? 'default' : 'secondary'}>
                          {trip.status === 'available' 
                            ? (language === 'ar' ? 'متاح' : 'Available')
                            : (language === 'ar' ? 'مكتمل' : 'Full')
                          }
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isRTL ? 'arabic-spacing flex-row-reverse' : ''}`}>
                    <TicketIcon className="h-5 w-5" />
                    {language === 'ar' ? 'الحجوزات الأخيرة' : 'Recent Bookings'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className={`flex items-center justify-between p-3 border rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <div className={isRTL ? 'text-right' : ''}>
                          <p className={`font-medium ${isRTL ? 'arabic-spacing' : ''}`}>
                            {booking.bookingReference}
                          </p>
                          <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {formatPrice(booking.totalAmount, booking.currency)}
                          </p>
                        </div>
                        <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                          {booking.status === 'confirmed' 
                            ? (language === 'ar' ? 'مؤكد' : 'Confirmed')
                            : (language === 'ar' ? 'معلق' : 'Pending')
                          }
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'companies':
        return (
          <div className="space-y-6">
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'إدارة الشركات' : 'Company Management'}
              </h2>
              <Button onClick={() => setShowCompanyForm(true)} className={isRTL ? 'arabic-spacing' : ''}>
                <Plus className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إضافة شركة' : 'Add Company'}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companies.map((company) => (
                <Card key={company.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className={`${isRTL ? 'arabic-spacing text-right' : ''}`}>
                      {company.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className={`text-gray-600 mb-4 ${isRTL ? 'arabic-spacing text-right' : ''}`}>
                      {company.description}
                    </p>
                    <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {showCompanyForm && (
              <CompanyForm isOpen={showCompanyForm} onClose={() => setShowCompanyForm(false)} />
            )}
          </div>
        );

      case 'routes':
        return (
          <div className="space-y-6">
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'إدارة المسارات' : 'Route Management'}
              </h2>
              <Button onClick={() => setShowRouteForm(true)} className={isRTL ? 'arabic-spacing' : ''}>
                <Plus className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إضافة مسار' : 'Add Route'}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {/* Routes will be displayed here */}
              <Card>
                <CardContent className="p-6">
                  <div className={`text-center py-8 ${isRTL ? 'arabic-spacing' : ''}`}>
                    <p className="text-gray-500">
                      {language === 'ar' ? 'لا توجد مسارات محفوظة' : 'No routes found'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'trips':
        return (
          <div className="space-y-6">
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'إدارة الرحلات' : 'Trip Management'}
              </h2>
              <Button onClick={() => setShowTripForm(true)} className={isRTL ? 'arabic-spacing' : ''}>
                <Plus className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إضافة رحلة' : 'Add Trip'}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <Card key={trip.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className={`${isRTL ? 'arabic-spacing text-right' : ''}`}>
                      {isRTL ? `${trip.arrivalCity} ← ${trip.departureCity}` : `${trip.departureCity} → ${trip.arrivalCity}`}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`space-y-3 ${isRTL ? 'text-right' : ''}`}>
                      <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {new Date(trip.departureDateTime).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                      <p className={`font-medium ${isRTL ? 'arabic-spacing' : ''}`}>
                        {formatPrice(trip.priceSAR, 'SAR')} / {formatPrice(trip.priceYER, 'YER')}
                      </p>
                      <Badge variant={trip.status === 'available' ? 'default' : 'secondary'}>
                        {trip.status === 'available' 
                          ? (language === 'ar' ? 'متاح' : 'Available')
                          : (language === 'ar' ? 'مكتمل' : 'Full')
                        }
                      </Badge>
                      <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'cities':
        return (
          <div className="space-y-6">
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'إدارة المدن' : 'City Management'}
              </h2>
              <Button onClick={() => setShowCityForm(true)} className={isRTL ? 'arabic-spacing' : ''}>
                <Plus className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {language === 'ar' ? 'إضافة مدينة' : 'Add City'}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cities.map((city) => (
                <Card key={city.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className={`${isRTL ? 'arabic-spacing text-right' : ''}`}>
                      {city.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`space-y-3 ${isRTL ? 'text-right' : ''}`}>
                      <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {language === 'ar' ? 'مدينة نشطة' : 'Active City'}
                      </p>
                      <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'bookings':
        return (
          <div className="space-y-6">
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'إدارة الحجوزات' : 'Booking Management'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b">
                        <tr className={isRTL ? 'text-right' : ''}>
                          <th className={`p-4 font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? 'رقم المرجع' : 'Reference'}
                          </th>
                          <th className={`p-4 font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? 'الراكب' : 'Passenger'}
                          </th>
                          <th className={`p-4 font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? 'المبلغ' : 'Amount'}
                          </th>
                          <th className={`p-4 font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? 'الحالة' : 'Status'}
                          </th>
                          <th className={`p-4 font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? 'الإجراءات' : 'Actions'}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((booking) => (
                          <tr key={booking.id} className="border-b hover:bg-gray-50">
                            <td className={`p-4 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                              {booking.bookingReference}
                            </td>
                            <td className={`p-4 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                              {(booking.passengerDetails as any)?.name || 'N/A'}
                            </td>
                            <td className={`p-4 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                              {formatPrice(booking.totalAmount, booking.currency)}
                            </td>
                            <td className={`p-4 ${isRTL ? 'text-right' : ''}`}>
                              <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                {booking.status === 'confirmed' 
                                  ? (language === 'ar' ? 'مؤكد' : 'Confirmed')
                                  : (language === 'ar' ? 'معلق' : 'Pending')
                                }
                              </Badge>
                            </td>
                            <td className={`p-4`}>
                              <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                <Button variant="outline" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'users':
        return <UsersManagement />;

      default:
        return (
          <div className={`text-center py-8 ${isRTL ? 'arabic-spacing' : ''}`}>
            <p className="text-gray-500">
              {language === 'ar' ? 'هذا القسم قيد التطوير' : 'This section is under development'}
            </p>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Mobile Menu Button */}
      <div className={`lg:hidden fixed top-4 z-50 ${isRTL ? 'right-4' : 'left-4'}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleSidebar}
          className="bg-white shadow-md hover:shadow-lg"
          data-testid="button-mobile-menu"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="mobile-overlay lg:hidden"
          onClick={() => setSidebarOpen(false)}
          data-testid="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <div 
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''} shadow-lg ${
          isRTL ? 'border-l border-gray-200' : 'border-r border-gray-200'
        }`}
        data-testid="admin-sidebar"
      >
        
        {/* Logo */}
        <div className={`p-6 border-b border-gray-200 ${isRTL ? 'text-right' : ''}`}>
          <h1 className={`text-2xl font-bold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
            {language === 'ar' ? 'بس جو' : 'BusGo'}
          </h1>
          <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
            {language === 'ar' ? 'لوحة التحكم' : 'Admin Panel'}
          </p>
        </div>

        {/* Navigation */}
        <nav className="mt-6">
          <ul className="space-y-2 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center px-4 py-3 text-sm rounded-lg transition-colors ${
                      isRTL ? 'flex-row-reverse text-right' : ''
                    } ${
                      isActive
                        ? isRTL 
                          ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-700'
                          : 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    data-testid={`nav-${item.id}`}
                  >
                    <Icon className={`h-5 w-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
                    <span className={isRTL ? 'arabic-spacing' : ''}>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button Only */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={`w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 ${
              isRTL ? 'flex-row-reverse arabic-spacing' : ''
            }`}
            data-testid="button-logout"
          >
            <LogOut className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
            {language === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${
        isRTL ? 'lg:mr-64' : 'lg:ml-64'
      } ${sidebarOpen && 'lg:blur-none'}`}>
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className={`mb-8 ${isRTL ? 'text-right' : ''}`}>
            <h1 className={`text-3xl font-bold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
              {navItems.find(item => item.id === activeTab)?.label || 
               (language === 'ar' ? 'لوحة التحكم' : 'Dashboard')}
            </h1>
            <p className={`text-gray-600 mt-2 ${isRTL ? 'arabic-spacing' : ''}`}>
              {language === 'ar' 
                ? 'إدارة منصة حجز الحافلات بسهولة وفعالية' 
                : 'Manage your bus booking platform with ease and efficiency'
              }
            </p>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {renderDashboardContent()}
          </div>
        </div>
      </div>

      {/* Forms */}
      {showRouteForm && <RouteForm isOpen={showRouteForm} onClose={() => setShowRouteForm(false)} />}
      {showTripForm && <TripForm isOpen={showTripForm} onClose={() => setShowTripForm(false)} />}
      {showCityForm && <CityForm isOpen={showCityForm} onClose={() => setShowCityForm(false)} />}
    </div>
  );
}