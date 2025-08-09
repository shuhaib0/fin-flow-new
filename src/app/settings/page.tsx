
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import withAuth from "@/components/auth/withAuth";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCompany } from '@/context/CompanyContext';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Edit, Save } from 'lucide-react';
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import { accounts } from '@/lib/data';

const companyProfileSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  details: z.string().optional(),
  logo: z.any().optional(),
});

type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;

function SettingsPage() {
  const { companyProfile, setCompanyProfile } = useCompany();
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState<string | null>(companyProfile.logo || null);

  const form = useForm<CompanyProfileFormData>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: {
      name: '',
      details: '',
    },
  });

  useEffect(() => {
    form.reset({
      name: companyProfile.name || 'My Company',
      details: companyProfile.details || '',
    });
    setLogoPreview(companyProfile.logo);
  }, [companyProfile, form]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
        form.setValue('logo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (values: CompanyProfileFormData) => {
    const newProfile = {
        name: values.name,
        details: values.details,
        logo: logoPreview,
    };
    setCompanyProfile(newProfile);
    toast({
      title: 'Settings Saved',
      description: 'Your company profile has been updated.',
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your company profile and application settings.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Company Profile</CardTitle>
          <CardDescription>This information will be displayed on your invoices and other documents.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={logoPreview || undefined} alt="Company Logo" />
                  <AvatarFallback className="text-2xl">
                    {form.watch('name')?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="relative">
                  <FormField
                    control={form.control}
                    name="logo"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                           <Input
                              id="logo-upload"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleLogoChange}
                            />
                        </FormControl>
                        <Button asChild variant="outline">
                          <label htmlFor="logo-upload" className="cursor-pointer">
                            <Edit className="mr-2 h-4 w-4" />
                            Change Logo
                          </label>
                        </Button>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Company LLC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="details"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Details</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Address, Tax ID, Contact Info"
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chart of Accounts</CardTitle>
          <CardDescription>Manage the foundational accounts for your bookkeeping.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartOfAccounts accounts={accounts} />
        </CardContent>
      </Card>

    </div>
  );
}

export default withAuth(SettingsPage);
