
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
import { Edit, Save, Bell, Mail, Users, PlusCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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

      <Tabs defaultValue="general">
        <TabsList className="mb-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="team">Team & Access</TabsTrigger>
        </TabsList>
        <TabsContent value="general">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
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
                </div>
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Bell />Dunning & Reminders</CardTitle>
                            <CardDescription>Automate your accounts receivable follow-up.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                <Label htmlFor="dunning-switch" className="font-medium">Enable Automatic Reminders</Label>
                                <Switch id="dunning-switch" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                When enabled, the system will automatically send email reminders for overdue invoices.
                                Templates and schedules can be configured below. (This is a mock-up)
                            </p>
                            <Button variant="outline" className="w-full" disabled><Mail className="mr-2"/>Configure Email Templates</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TabsContent>
        <TabsContent value="team">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2"><Users /> Team Members</CardTitle>
                                <CardDescription>Invite and manage your team members.</CardDescription>
                            </div>
                            <Button><PlusCircle className="mr-2" /> Invite Member</Button>
                        </CardHeader>
                        <CardContent>
                           <div className="rounded-md border">
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                            User management coming soon.
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                             </Table>
                           </div>
                        </CardContent>
                    </Card>
                </div>
                 <div className="lg:col-span-1">
                     <Card>
                        <CardHeader>
                            <CardTitle>Roles & Permissions</CardTitle>
                            <CardDescription>Define what each team member can see and do.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                                Role builder coming soon.
                            </div>
                        </CardContent>
                     </Card>
                </div>
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default withAuth(SettingsPage);
