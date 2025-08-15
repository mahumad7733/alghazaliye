import { useState, useEffect } from 'react';
import { Link } from 'wouter';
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
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { CompanyForm } from '@/components/company-form';
import { RouteForm } from '@/components/route-form';
import { TripForm } from '@/components/trip-form';
import { CityForm } from '@/components/city-form';
import { AdminLoginInfo } from '@/components/admin-login-info';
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

  // Force RTL direction for admin dashboard
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    
    // Add RTL class to body for additional styling
    if (isRTL) {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }
  }, [language, isRTL]);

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
    { id: 'dashboard', label: t('dashboard', language), icon: LayoutDashboard },
    { id: 'companies', label: t('companies', language), icon: Building },
    { id: 'cities', label: language === 'ar' ? 'المدن' : 'Cities', icon: MapPin },
    { id: 'routes', label: t('routes', language), icon: Route },
    { id: 'trips', label: t('trips', language), icon: Bus },
    { id: 'bookings', label: t('bookings', language), icon: TicketIcon },
    { id: 'users', label: language === 'ar' ? 'المستخدمون' : 'Users', icon: User },
    { id: 'reports', label: t('reports', language), icon: BarChart3 },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card data-testid="stat-available-trips">
                <CardContent className="p-6">
                  <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="p-2 bg-blue-500 bg-opacity-10 rounded-lg">
                      <Bus className="w-6 h-6 text-blue-500" />
                    </div>
                    <div className={`${isRTL ? 'mr-4 text-right' : 'ml-4'}`}>
                      <p className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {t('availableTripsCount', language)}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statsLoading ? '...' : stats?.availableTrips || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="stat-total-bookings">
                <CardContent className="p-6">
                  <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="p-2 bg-green-500 bg-opacity-10 rounded-lg">
                      <TicketIcon className="w-6 h-6 text-green-500" />
                    </div>
                    <div className={`${isRTL ? 'mr-4 text-right' : 'ml-4'}`}>
                      <p className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {t('totalBookings', language)}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statsLoading ? '...' : stats?.totalBookings || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="stat-revenue">
                <CardContent className="p-6">
                  <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="p-2 bg-orange-500 bg-opacity-10 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-orange-500" />
                    </div>
                    <div className={`${isRTL ? 'mr-4 text-right' : 'ml-4'}`}>
                      <p className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {t('revenue', language)}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statsLoading ? '...' : formatPrice(
                          stats?.totalRevenue?.SAR?.toString() || '0',
                          stats?.totalRevenue?.YER?.toString() || '0'
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="stat-companies">
                <CardContent className="p-6">
                  <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="p-2 bg-purple-500 bg-opacity-10 rounded-lg">
                      <Building className="w-6 h-6 text-purple-500" />
                    </div>
                    <div className={`${isRTL ? 'mr-4 text-right' : 'ml-4'}`}>
                      <p className={`text-sm font-medium text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                        {t('totalCompanies', language)}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statsLoading ? '...' : stats?.totalCompanies || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts and Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <CardTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`}>
                    {language === 'ar' ? 'الحجوزات الأخيرة' : 'Recent Bookings'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full" data-testid="recent-bookings-table">
                      <thead>
                        <tr className="border-b">
                          <th className={`${isRTL ? 'text-right arabic-spacing' : 'text-left'} text-sm font-medium text-gray-500 pb-2`}>
                            {language === 'ar' ? 'رقم الحجز' : 'Booking ID'}
                          </th>
                          <th className={`${isRTL ? 'text-right arabic-spacing' : 'text-left'} text-sm font-medium text-gray-500 pb-2`}>
                            {language === 'ar' ? 'المبلغ' : 'Amount'}
                          </th>
                          <th className={`${isRTL ? 'text-right arabic-spacing' : 'text-left'} text-sm font-medium text-gray-500 pb-2`}>
                            {language === 'ar' ? 'الحالة' : 'Status'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {bookings.slice(0, 5).map((booking) => (
                          <tr key={booking.id} data-testid={`booking-row-${booking.id}`}>
                            <td className={`py-2 text-sm font-medium text-gray-900 ${isRTL ? 'text-right arabic-spacing' : ''}`}>
                              #{booking.bookingReference}
                            </td>
                            <td className={`py-2 text-sm text-gray-600 ${isRTL ? 'text-right' : ''}`}>
                              {booking.totalAmount} {booking.currency}
                            </td>
                            <td className={`py-2 ${isRTL ? 'text-right' : ''}`}>
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${isRTL ? 'arabic-spacing' : ''} ${
                                booking.status === 'confirmed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {language === 'ar' ? 
                                  (booking.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار') : 
                                  booking.status
                                }
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Trip Management */}
              <Card>
                <CardHeader className={`flex ${isRTL ? 'flex-row-reverse' : 'flex-row'} items-center justify-between`}>
                  <CardTitle className={`${isRTL ? 'text-right arabic-spacing' : ''}`}>
                    {language === 'ar' ? 'إدارة الرحلات' : 'Trip Management'}
                  </CardTitle>
                  <Button 
                    className="btn-primary-orange"
                    size="sm"
                    onClick={() => setShowTripForm(true)}
                    data-testid="button-add-trip"
                  >
                    <Plus className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    <span className={isRTL ? 'arabic-spacing' : ''}>{t('addTrip', language)}</span>
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {trips.slice(0, 5).map((trip) => {
                      const company = companies.find((c) => c.id === trip.companyId);
                      return (
                        <div key={trip.id} className={`flex ${isRTL ? 'flex-row-reverse' : ''} justify-between items-center p-4 border rounded-lg`} data-testid={`trip-item-${trip.id}`}>
                          <div className={isRTL ? 'text-right' : ''}>
                            <h4 className={`font-medium text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                              {trip.departureCity} ← {trip.arrivalCity}
                            </h4>
                            <p className={`text-sm text-gray-600 ${isRTL ? 'arabic-spacing' : ''}`}>
                              {company?.name} • {new Date(trip.departureDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                            <span className="text-sm text-green-600">
                              <CheckCircle className="w-4 h-4 inline mr-1" />
                              {trip.status}
                            </span>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-trip-${trip.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-delete-trip-${trip.id}`}>
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'companies':
        return (
          <div className="space-y-6">
            <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                {t('companies', language)}
              </h2>
              <Button 
                className="btn-primary-orange"
                onClick={() => setShowCompanyForm(true)}
                data-testid="button-add-company"
              >
                <Plus className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                <span className={isRTL ? 'arabic-spacing' : ''}>{t('addCompany', language)}</span>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companies.map((company) => (
                <Card key={company.id} data-testid={`company-card-${company.id}`}>
                  <CardContent className="p-6">
                    <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-4' : 'space-x-4'} mb-4`}>
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        {company.logo ? (
                          <img src={company.logo} alt={company.name} className="w-8 h-8 object-contain" />
                        ) : (
                          <Building className="w-6 h-6 text-gray-500" />
                        )}
                      </div>
                      <div className={isRTL ? 'text-right' : ''}>
                        <h3 className={`font-semibold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                          {company.name}
                        </h3>
                        <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
                          {company.description}
                        </p>
                      </div>
                    </div>
                    <div className={`flex ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                      <Button variant="outline" size="sm" data-testid={`button-edit-company-${company.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" data-testid={`button-delete-company-${company.id}`}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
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
            <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h2 className={`text-2xl font-bold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                {language === 'ar' ? 'المدن' : 'Cities'}
              </h2>
              <Button 
                className="btn-primary-orange"
                onClick={() => setShowCityForm(true)}
                data-testid="button-add-city"
              >
                <Plus className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                <span className={isRTL ? 'arabic-spacing' : ''}>
                  {language === 'ar' ? 'إضافة مدينة' : 'Add City'}
                </span>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cities.map((city) => (
                <Card key={city.id} data-testid={`city-card-${city.id}`}>
                  <CardContent className="p-6">
                    <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <MapPin className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className={isRTL ? 'text-right' : ''}>
                          <h3 className={`font-semibold text-gray-900 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' ? city.nameAr : city.name}
                          </h3>
                          <p className={`text-sm text-gray-500 ${isRTL ? 'arabic-spacing' : ''}`}>
                            {language === 'ar' 
                              ? (city.country === 'YE' ? 'اليمن' : 'السعودية')
                              : (city.country === 'YE' ? 'Yemen' : 'Saudi Arabia')
                            }
                          </p>
                        </div>
                      </div>
                      <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          city.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        } ${isRTL ? 'arabic-spacing' : ''}`}>
                          {language === 'ar' 
                            ? (city.isActive ? 'نشط' : 'غير نشط')
                            : (city.isActive ? 'Active' : 'Inactive')
                          }
                        </span>
                      </div>
                    </div>
                    
                    <div className={`flex ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'}`}>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          // TODO: Implement edit city functionality
                        }}
                        data-testid={`button-edit-city-${city.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          // TODO: Implement delete city functionality
                        }}
                        data-testid={`button-delete-city-${city.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'users':
        return <UsersManagement />;

      default:
        return (
          <div className="text-center py-8" data-testid="tab-content-placeholder">
            <p className="text-gray-500">Content for {activeTab} tab will be implemented here.</p>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Admin Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex justify-between items-center h-16 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Link href="/">
                <h1 className={`text-2xl font-bold text-primary-blue cursor-pointer ${isRTL ? 'arabic-spacing' : ''}`} data-testid="admin-logo">
                  {language === 'ar' ? 'إدارة BusGo' : 'BusGo Admin'}
                </h1>
              </Link>
            </div>
            <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-4' : 'space-x-4'}`}>
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-profile">
                <UserCircle className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className={`flex ${isRTL ? 'flex-row-reverse' : ''}`}>
        {/* Sidebar */}
        <div className={`w-64 bg-white shadow-sm h-screen sticky top-16 admin-sidebar`}>
          <nav className={`mt-5 ${isRTL ? 'pr-2' : 'pl-2'}`}>
            <div className={`${isRTL ? 'pr-2 pl-2' : 'px-2'} space-y-1`}>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full ${isRTL ? 'text-right' : 'text-left'} group flex items-center ${isRTL ? 'flex-row-reverse justify-start' : 'justify-start'} px-3 py-3 text-sm font-medium rounded-md transition-colors ${
                      activeTab === item.id
                        ? 'bg-primary-blue-light text-primary-blue'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    data-testid={`nav-${item.id}`}
                  >
                    <Icon className={`w-5 h-5 ${isRTL ? 'ml-3 rtl-flip' : 'mr-3'} shrink-0`} />
                    <span className={`${isRTL ? 'arabic-spacing text-right' : 'text-left'} leading-relaxed`}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className={`flex-1 p-8 ${isRTL ? 'text-right' : ''}`} data-testid="admin-main-content">
          {/* Admin Login Info - Only show on dashboard */}
          {activeTab === 'dashboard' && <AdminLoginInfo />}
          {renderTabContent()}
        </div>
      </div>

      {/* Modals */}
      {showCompanyForm && (
        <CompanyForm
          isOpen={showCompanyForm}
          onClose={() => setShowCompanyForm(false)}
        />
      )}

      {showRouteForm && (
        <RouteForm
          isOpen={showRouteForm}
          onClose={() => setShowRouteForm(false)}
        />
      )}

      {showTripForm && (
        <TripForm
          isOpen={showTripForm}
          onClose={() => setShowTripForm(false)}
        />
      )}

      {showCityForm && (
        <CityForm
          isOpen={showCityForm}
          onClose={() => setShowCityForm(false)}
        />
      )}
    </div>
  );
}
