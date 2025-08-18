
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import type { Vendor } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Truck } from 'lucide-react';
import { VendorList } from '@/components/vendors/vendor-list';
import { VendorActions } from '@/components/vendors/vendor-actions';
import * as vendorService from '@/lib/services/vendorService';

function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();

  const fetchVendors = async () => {
    if (!appUser?.tenantId) return;
    try {
        setLoading(true);
        const fetchedVendors = await vendorService.getAllVendors(appUser.tenantId);
        setVendors(fetchedVendors);
    } catch (error) {
        console.error("Failed to fetch vendors:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load vendors.' });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (appUser?.tenantId) {
        fetchVendors();
    }
  }, [appUser, toast]);

  const handleAddVendor = async (newVendorData: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>) => {
    if (!appUser?.tenantId) return;
    try {
        const newVendor = await vendorService.addVendor(newVendorData, appUser.tenantId);
        setVendors(prev => [...prev, newVendor]);
        toast({ title: 'Vendor Added', description: `${newVendor.name} has been successfully added.` });
    } catch(error) {
        console.error("Failed to add vendor:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to add new vendor.' });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Truck className="size-7" />
            Vendors
          </h1>
          <p className="text-muted-foreground">Manage the companies and people you pay.</p>
        </div>
        <VendorActions onAddVendor={handleAddVendor} />
      </div>

      {loading ? (
        <div className="space-y-2 mt-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <VendorList vendors={vendors} onVendorUpdated={fetchVendors} />
      )}
    </div>
  );
}

export default withAuth(VendorsPage);
