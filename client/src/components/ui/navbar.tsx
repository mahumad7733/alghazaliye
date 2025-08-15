import { useState } from 'react';
import { Link } from 'wouter';
import { Globe, DollarSign, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/hooks/use-language';
import { useCurrency } from '@/hooks/use-currency';
import { t } from '@/lib/i18n';

export function Navbar() {
  const { language, setLanguage, isRTL } = useLanguage();
  const { currency, setCurrency } = useCurrency();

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
                <Link href="/">
                  <a className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-home">
                    {t('home', language)}
                  </a>
                </Link>
                <a href="#" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-bookings">
                  {t('myBookings', language)}
                </a>
                <a href="#" className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-help">
                  {t('help', language)}
                </a>
                <Link href="/admin">
                  <a className={`text-gray-700 hover:text-primary-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${isRTL ? 'arabic-spacing' : ''}`} data-testid="link-admin">
                    {t('admin', language)}
                  </a>
                </Link>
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

            <Button className="btn-primary-orange" size="sm" data-testid="button-signin">
              {t('signIn', language)}
            </Button>
            <Link href="/admin">
              <Button variant="outline" className="border-primary-blue text-primary-blue hover:bg-primary-blue hover:text-white" size="sm" data-testid="button-admin">
                {t('admin', language)}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
