
'use client';

import { useForm, useFieldArray } from 'react-hook-form';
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
import { Edit, Save, Bell, Mail, Users, PlusCircle, Pencil, Banknote, Percent, Library } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUsers } from '@/hooks/use-users';
import type { AppUser, Role, PermissionSet, ModuleScope, Action, TaxRate } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';

const companyProfileSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  details: z.string().optional(),
  logo: z.any().optional(),
});

type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;

const addUserSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
    roleId: z.string().min(1, 'Role is required'),
});

type AddUserFormData = z.infer<typeof addUserSchema>;

const ALL_MODULES: ModuleScope[] = ['dashboard', 'clients', 'sales.invoices', 'sales.quotations', 'sales.proposals', 'accounting.overview', 'accounting.journal', 'accounting.bills', 'reports', 'ai'];
const ALL_ACTIONS: Action[] = ['read', 'create', 'update', 'delete', 'admin'];

const addRoleSchema = z.object({
    name: z.string().min(1, 'Role name is required'),
    description: z.string().optional(),
    permissions: z.record(z.nativeEnum(ALL_MODULES), z.array(z.nativeEnum(ALL_ACTIONS)).optional())
});

type AddRoleFormData = z.infer<typeof addRoleSchema>;

const taxRateSchema = z.object({
    name: z.string().min(1, 'Tax rate name is required'),
    rate: z.coerce.number().min(0, 'Rate must be positive').max(100, 'Rate cannot exceed 100'),
});
type TaxRateFormData = z.infer<typeof taxRateSchema>;

const taxPresetSchema = z.object({
    country: z.enum(['ca']),
});
type TaxPresetFormData = z.infer<typeof taxPresetSchema>;

function SettingsPage() {
  const { companyProfile, setCompanyProfile, addTaxRate, loadTaxPreset } = useCompany();
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState<string | null>(companyProfile.logo || null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [isAddTaxOpen, setIsAddTaxOpen] = useState(false);
  const [isLoadPresetOpen, setIsLoadPresetOpen] = useState(false);
  const { users, roles, addUser, addRole } = useUsers('tenant-1');

  const profileForm = useForm<CompanyProfileFormData>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: {
      name: '',
      details: '',
    },
  });
  
  const addUserForm = useForm<AddUserFormData>({
    resolver: zodResolver(addUserSchema),
    defaultValues: {
        name: '',
        email: '',
        roleId: '',
    }
  });

  const addRoleForm = useForm<AddRoleFormData>({
    resolver: zodResolver(addRoleSchema),
    defaultValues: {
        name: '',
        description: '',
        permissions: {},
    }
  });
  
  const addTaxForm = useForm<TaxRateFormData>({
      resolver: zodResolver(taxRateSchema),
      defaultValues: {
          name: '',
          rate: 0,
      }
  });

  const taxPresetForm = useForm<TaxPresetFormData>({
      resolver: zodResolver(taxPresetSchema),
      defaultValues: {
          country: 'ca',
      }
  });

  useEffect(() => {
    profileForm.reset({
      name: companyProfile.name || 'My Company',
      details: companyProfile.details || '',
    });
    setLogoPreview(companyProfile.logo);
  }, [companyProfile, profileForm]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
        profileForm.setValue('logo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onProfileSubmit = (values: CompanyProfileFormData) => {
    setCompanyProfile({
        ...companyProfile,
        name: values.name,
        details: values.details,
        logo: logoPreview,
    });
    toast({
      title: 'Settings Saved',
      description: 'Your company profile has been updated.',
    });
  };
  
  const onAddUserSubmit = (values: AddUserFormData) => {
    const newUser: Omit<AppUser, 'uid' | 'tenantId' | 'memberships'> = {
        name: values.name,
        displayName: values.name,
        email: values.email,
        roleId: values.roleId,
        status: 'invited',
    }
    addUser(newUser);
    toast({
      title: 'User Invited',
      description: `${values.name} has been invited to join the team.`,
    });
    setIsAddUserOpen(false);
    addUserForm.reset();
  };
  
  const onAddRoleSubmit = (values: AddRoleFormData) => {
    const newRole: Omit<Role, 'id' | 'tenantId' | 'isSystemRole'> = {
        name: values.name,
        description: values.description,
        permissions: values.permissions,
    };
    addRole(newRole);
    toast({
        title: 'Role Created',
        description: `The role "${values.name}" has been successfully created.`,
    });
    setIsAddRoleOpen(false);
    addRoleForm.reset();
  }
  
  const onAddTaxSubmit = (values: TaxRateFormData) => {
    const newTaxRate: Omit<TaxRate, 'id'> = {
        name: values.name,
        rate: values.rate,
        isDefault: false, // Defaulting to false for now
    };
    addTaxRate(newTaxRate);
    toast({
        title: 'Tax Rate Added',
        description: `Tax rate "${values.name}" at ${values.rate}% has been added.`,
    });
    setIsAddTaxOpen(false);
    addTaxForm.reset();
  };

  const onLoadPresetSubmit = (values: TaxPresetFormData) => {
    loadTaxPreset(values.country);
    toast({
        title: 'Tax Preset Loaded',
        description: `Tax rates for ${values.country.toUpperCase()} have been added.`,
    });
    setIsLoadPresetOpen(false);
  }
  
  const handleAdminCheck = (module: ModuleScope, checked: boolean) => {
      if (checked) {
          addRoleForm.setValue(`permissions.${module}`, ['admin', 'read', 'create', 'update', 'delete']);
      } else {
          addRoleForm.setValue(`permissions.${module}`, []);
      }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your company profile and application settings.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="mb-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="financials">Financials</TabsTrigger>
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
                        <Form {...profileForm}>
                            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                            <div className="flex items-center gap-6">
                                <Avatar className="h-20 w-20">
                                <AvatarImage src={logoPreview || undefined} alt="Company Logo" />
                                <AvatarFallback className="text-2xl">
                                    {profileForm.watch('name')?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                                </Avatar>
                                <div className="relative">
                                <FormField
                                    control={profileForm.control}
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
                                control={profileForm.control}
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
                                control={profileForm.control}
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
        <TabsContent value="financials">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Banknote /> Base Currency</CardTitle>
                            <CardDescription>Set the default currency for all transactions and reports.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select defaultValue={companyProfile.baseCurrency} onValueChange={(value) => setCompanyProfile({...companyProfile, baseCurrency: value as 'USD' | 'EUR' | 'GBP'})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="USD">USD - United States Dollar</SelectItem>
                                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                               <CardTitle className="flex items-center gap-2"><Percent /> Tax Rates</CardTitle>
                               <CardDescription>Manage tax rates for your invoices and bills.</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Dialog open={isLoadPresetOpen} onOpenChange={setIsLoadPresetOpen}>
                                    <DialogTrigger asChild><Button variant="outline"><Library className="mr-2"/>Load Preset</Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Load Tax Preset</DialogTitle>
                                        </DialogHeader>
                                        <Form {...taxPresetForm}>
                                            <form onSubmit={taxPresetForm.handleSubmit(onLoadPresetSubmit)} className="space-y-4">
                                                <FormField control={taxPresetForm.control} name="country" render={({field}) => (
                                                    <FormItem><FormLabel>Country</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="ca">Canada</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage/></FormItem>
                                                )}/>
                                                <DialogFooter>
                                                    <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                                                    <Button type="submit">Load</Button>
                                                </DialogFooter>
                                            </form>
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                                <Dialog open={isAddTaxOpen} onOpenChange={setIsAddTaxOpen}>
                                    <DialogTrigger asChild>
                                        <Button><PlusCircle className="mr-2" /> Add Tax Rate</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Add New Tax Rate</DialogTitle></DialogHeader>
                                        <Form {...addTaxForm}>
                                            <form onSubmit={addTaxForm.handleSubmit(onAddTaxSubmit)} className="space-y-4">
                                                <FormField control={addTaxForm.control} name="name" render={({field}) => (
                                                    <FormItem><FormLabel>Tax Name</FormLabel><FormControl><Input placeholder="e.g., VAT, GST" {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={addTaxForm.control} name="rate" render={({field}) => (
                                                    <FormItem><FormLabel>Rate (%)</FormLabel><FormControl><Input type="number" placeholder="20" {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <DialogFooter>
                                                    <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                                                    <Button type="submit">Add Rate</Button>
                                                </DialogFooter>
                                            </form>
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                         </CardHeader>
                         <CardContent>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Rate</TableHead>
                                            <TableHead>Default</TableHead>
                                            <TableHead><span className="sr-only">Actions</span></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {companyProfile.taxRates && companyProfile.taxRates.length > 0 ? (
                                            companyProfile.taxRates.map(tax => (
                                               <TableRow key={tax.id}>
                                                    <TableCell className="font-medium">{tax.name}</TableCell>
                                                    <TableCell>{tax.rate}%</TableCell>
                                                    <TableCell><Checkbox checked={tax.isDefault} disabled /></TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon" disabled><Pencil className="h-4 w-4" /></Button>
                                                    </TableCell>
                                               </TableRow>
                                            ))
                                        ) : (
                                           <TableRow>
                                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                    No tax rates defined.
                                                </TableCell>
                                           </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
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
                             <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                                <DialogTrigger asChild>
                                    <Button><PlusCircle className="mr-2" /> Add User</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Add a New Team Member</DialogTitle>
                                    </DialogHeader>
                                     <Form {...addUserForm}>
                                        <form onSubmit={addUserForm.handleSubmit(onAddUserSubmit)} className="space-y-4">
                                            <FormField
                                                control={addUserForm.control}
                                                name="name"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={addUserForm.control}
                                                name="email"
                                                render={({ field }) => (
                                                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="john.doe@company.com" {...field} /></FormControl><FormMessage /></FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={addUserForm.control}
                                                name="roleId"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Role</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl><SelectTrigger><SelectValue placeholder="Select a role" /></SelectTrigger></FormControl>
                                                            <SelectContent>
                                                                {roles.map(role => <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>)}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <DialogFooter>
                                                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                                                <Button type="submit">Send Invitation</Button>
                                            </DialogFooter>
                                        </form>
                                     </Form>
                                </DialogContent>
                            </Dialog>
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
                                    {users.length > 0 ? users.map(user => (
                                       <TableRow key={user.uid}>
                                            <TableCell className="font-medium">{user.displayName}</TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>{roles.find(r => r.id === user.roleId)?.name || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className="capitalize">{user.status}</Badge>
                                            </TableCell>
                                       </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                No users found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                             </Table>
                           </div>
                        </CardContent>
                    </Card>
                </div>
                 <div className="lg:col-span-1">
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                               <CardTitle>Roles & Permissions</CardTitle>
                               <CardDescription>Define what each team member can see and do.</CardDescription>
                            </div>
                            <Dialog open={isAddRoleOpen} onOpenChange={setIsAddRoleOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm"><PlusCircle className="mr-2" /> Add Role</Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-2xl">
                                    <DialogHeader><DialogTitle>Create a New Role</DialogTitle></DialogHeader>
                                    <Form {...addRoleForm}>
                                        <form onSubmit={addRoleForm.handleSubmit(onAddRoleSubmit)} className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <FormField control={addRoleForm.control} name="name" render={({field}) => (
                                                    <FormItem><FormLabel>Role Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={addRoleForm.control} name="description" render={({field}) => (
                                                    <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                            </div>
                                            <div>
                                                <Label>Permissions</Label>
                                                <div className="mt-2 rounded-md border max-h-60 overflow-y-auto">
                                                    <Table>
                                                        <TableHeader>
                                                            <TableRow>
                                                                <TableHead>Module</TableHead>
                                                                <TableHead>Read</TableHead>
                                                                <TableHead>Create</TableHead>
                                                                <TableHead>Update</TableHead>
                                                                <TableHead>Delete</TableHead>
                                                                <TableHead>Admin</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {ALL_MODULES.map((module) => (
                                                                <TableRow key={module}>
                                                                    <TableCell className="font-medium capitalize">{module.replace('.', ' ')}</TableCell>
                                                                    {ALL_ACTIONS.filter(a => a !== 'admin').map((action) => (
                                                                        <TableCell key={action}>
                                                                            <FormField
                                                                                control={addRoleForm.control}
                                                                                name={`permissions.${module}`}
                                                                                render={({ field }) => (
                                                                                    <FormItem>
                                                                                        <FormControl>
                                                                                            <Checkbox
                                                                                                checked={field.value?.includes(action)}
                                                                                                onCheckedChange={(checked) => {
                                                                                                    const current = field.value || [];
                                                                                                    if (checked) {
                                                                                                        field.onChange([...current, action]);
                                                                                                    } else {
                                                                                                        field.onChange(current.filter(value => value !== action));
                                                                                                    }
                                                                                                }}
                                                                                            />
                                                                                        </FormControl>
                                                                                    </FormItem>
                                                                                )}
                                                                            />
                                                                        </TableCell>
                                                                    ))}
                                                                    <TableCell>
                                                                        <Checkbox onCheckedChange={(checked) => handleAdminCheck(module, checked === true)} />
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                                                <Button type="submit">Create Role</Button>
                                            </DialogFooter>
                                        </form>
                                    </Form>
                                </DialogContent>
                            </Dialog>
                        </CardHeader>
                        <CardContent className="space-y-2">
                           {roles.map((role, index) => (
                               <div key={role.id}>
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-0.5">
                                            <p className="font-medium">{role.name}</p>
                                            <p className="text-xs text-muted-foreground">{role.description}</p>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                                            <Pencil className="h-4 w-4"/>
                                            <span className="sr-only">Edit Role</span>
                                        </Button>
                                    </div>
                                    {index < roles.length -1 && <Separator className="mt-2" />}
                               </div>
                           ))}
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
