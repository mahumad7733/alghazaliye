import { useState } from 'react';
import { Link } from 'wouter';
import { Globe, DollarSign, ChevronDown, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { useAuth } from '@/hooks/useAuth';
import { t } from '@/lib/i18n';

export function Navbar() {
  const { language, setLanguage, isRTL } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const { user, isAuthenticated } = useAuth();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex justify-between items-center h-16 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className={`text-2xl font-bold text-primary-blue cursor-pointer ${isRTL ? 'arabic-spacing' : ''}`} data-testid="logo">
                  BusGo
                </h1>
              </Link>
            </div>
            <div className={`hidden md:block ${isRTL ? 'mr-10' : 'ml-10'}`}>
              <div className={`flex items-baseline ${isRTL ? 'space-x-reverse space-x-4' : 'space-x-4'}`}>
                <Link href="/" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-home">
                  {t('home', language)}
                </Link>
                <a href="#" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-bookings">
                  {t('myBookings', language)}
                </a>
                <a href="#" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-help">
                  {t('help', language)}
                </a>
                {isAuthenticated && user?.role === 'admin' && (
                  <Link href="/admin" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-admin">
                    لوحة التحكم
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-4' : 'space-x-4'}`}>
            {/* Language Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="button-language">
                  <Globe className="w-4 h-4 mr-2" />
                  <span className="text-sm font-medium">{language.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage('en')} data-testid="option-language-en">
                  English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('ar')} data-testid="option-language-ar">
                  العربية
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Currency Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="button-currency">
                  <DollarSign className="w-4 h-4 mr-2" />
                  <span className="text-sm font-medium">{currency}</span>
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setCurrency('SAR')} data-testid="option-currency-sar">
                  SAR
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrency('YER')} data-testid="option-currency-yer">
                  YER
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Admin Dashboard Button - Direct Access */}
            {isAuthenticated && user?.role === 'admin' && (
              <Link href="/admin">
                <Button variant="outline" className="border-primary-blue text-primary-blue hover:bg-primary-blue hover:text-white" size="sm" data-testid="button-admin-direct">
                  {language === 'ar' ? 'لوحة التحكم' : 'Admin Dashboard'}
                </Button>
              </Link>
            )}

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-user-menu">
                    <User className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">
                      {user.firstName} {user.lastName}
                    </span>
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <span className="text-sm text-gray-600">{user.email}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button className="btn-primary-orange" size="sm" data-testid="button-signin" onClick={() => window.location.href = '/api/login'}>
                {t('signIn', language)}
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
