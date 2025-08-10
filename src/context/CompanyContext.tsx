
'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CompanyProfile, TaxRate } from '@/lib/types';

interface CompanyContextType {
  companyProfile: CompanyProfile;
  setCompanyProfile: (profile: CompanyProfile) => void;
  addTaxRate: (taxRate: Omit<TaxRate, 'id'>) => void;
  loadTaxPreset: (country: 'ca') => void;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

const defaultProfile: CompanyProfile = {
  name: 'Ailutions',
  logo: null,
  details: '123 AI Lane, San Francisco, CA 94107',
  baseCurrency: 'USD',
  taxRates: [],
};

const taxPresets = {
    ca: [
        { name: 'GST', rate: 5 },
        { name: 'PST (BC)', rate: 7 },
        { name: 'HST (ON)', rate: 13 },
    ]
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [companyProfile, setProfile] = useState<CompanyProfile>(defaultProfile);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load from localStorage on initial client-side render
    try {
      const storedProfile = localStorage.getItem('companyProfile');
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
    } catch (error) {
      console.error("Failed to parse company profile from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  const setCompanyProfile = (profile: CompanyProfile) => {
    setProfile(profile);
    try {
      localStorage.setItem('companyProfile', JSON.stringify(profile));
    } catch (error) {
      console.error("Failed to save company profile to localStorage", error);
    }
  };
  
  const addTaxRate = (taxRate: Omit<TaxRate, 'id'>) => {
      const newTaxRate = { ...taxRate, id: `tax-${Date.now()}` };
      const updatedProfile = {
          ...companyProfile,
          taxRates: [...(companyProfile.taxRates || []), newTaxRate]
      };
      setCompanyProfile(updatedProfile);
  };
  
  const loadTaxPreset = (country: 'ca') => {
      const presetRates = taxPresets[country];
      const newRates = presetRates.map(rate => ({
          ...rate,
          id: `tax-preset-${country}-${rate.name.toLowerCase()}-${Date.now()}`,
          isDefault: false
      }));

      const currentTaxRates = companyProfile.taxRates || [];
      // Filter out existing rates with the same name to avoid duplicates
      const existingRateNames = new Set(currentTaxRates.map(r => r.name));
      const filteredNewRates = newRates.filter(r => !existingRateNames.has(r.name));
      
      const updatedProfile = {
          ...companyProfile,
          taxRates: [...currentTaxRates, ...filteredNewRates]
      };
      setCompanyProfile(updatedProfile);
  };

  if (!isLoaded) {
    return null; // or a loading spinner, but null avoids flash of default content
  }

  return (
    <CompanyContext.Provider value={{ companyProfile, setCompanyProfile, addTaxRate, loadTaxPreset }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (context === undefined) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
}
