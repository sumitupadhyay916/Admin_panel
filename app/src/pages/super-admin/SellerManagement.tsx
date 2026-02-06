import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockSellers, mockProducts, mockOrders } from '@/services/mockData';
import type { Seller } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, 
  Edit2, 
  Ban, 
  CheckCircle, 
  Store,
  Package,
  ShoppingBag,
  IndianRupee,
  MoreHorizontal,
  Eye,
  TrendingUp,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const sellerFormSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  commissionRate: z.number().min(0).max(50),
  status: z.enum(['active', 'inactive', 'suspended']),
});

type SellerFormValues = z.infer<typeof sellerFormSchema>;

export default function SellerManagement() {
  const [sellers, setSellers] = useState<Seller[]>(mockSellers);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const form = useForm<SellerFormValues>({
    resolver: zodResolver(sellerFormSchema),
    defaultValues: {
      businessName: '',
      name: '',
      email: '',
      phone: '',
      commissionRate: 15,
      status: 'active',
    },
  });

  const editForm = useForm<SellerFormValues>({
    resolver: zodResolver(sellerFormSchema),
    defaultValues: {
      businessName: '',
      name: '',
      email: '',
      phone: '',
      commissionRate: 15,
      status: 'active',
    },
  });

  const handleAddSeller = (data: SellerFormValues) => {
    const newSeller: Seller = {
      id: `se-${Date.now()}`,
      email: data.email,
      name: data.name,
      role: 'seller',
      phone: data.phone,
      status: data.status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      businessName: data.businessName,
      businessAddress: '',
      commissionRate: data.commissionRate,
      totalEarnings: 0,
      availableBalance: 0,
      pendingBalance: 0,
      createdBy: 'sa-001',
    };
    setSellers([...sellers, newSeller]);
    setIsAddDialogOpen(false);
    form.reset();
  };

  const handleEditSeller = (data: SellerFormValues) => {
    if (selectedSeller) {
      setSellers(sellers.map(s => 
        s.id === selectedSeller.id 
          ? { 
              ...s, 
              ...data, 
              businessName: data.businessName,
              updatedAt: new Date().toISOString() 
            }
          : s
      ));
      setIsEditDialogOpen(false);
      setSelectedSeller(null);
    }
  };

  const handleToggleStatus = (seller: Seller) => {
    const newStatus = seller.status === 'active' ? 'suspended' : 'active';
    setSellers(sellers.map(s => 
      s.id === seller.id 
        ? { ...s, status: newStatus, updatedAt: new Date().toISOString() }
        : s
    ));
  };

  const openEditDialog = (seller: Seller) => {
    setSelectedSeller(seller);
    editForm.reset({
      businessName: seller.businessName,
      name: seller.name,
      email: seller.email,
      phone: seller.phone || '',
      commissionRate: seller.commissionRate,
      status: seller.status as 'active' | 'inactive' | 'suspended',
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (seller: Seller) => {
    setSelectedSeller(seller);
    setIsViewDialogOpen(true);
  };

  const getSellerStats = (sellerId: string) => {
    const products = mockProducts.filter(p => p.sellerId === sellerId).length;
    const orders = mockOrders.filter(o => o.items.some(i => i.sellerId === sellerId)).length;
    return { products, orders };
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const columns: ColumnDef<Seller>[] = useMemo(() => [
    {
      accessorKey: 'businessName',
      header: 'Seller',
      cell: ({ row }) => {
        const seller = row.original;
        return (
          <div className="flex items-center gap-3">
            <img
              src={seller.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${seller.id}`}
              alt={seller.name}
              className="h-10 w-10 rounded-full"
            />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{seller.businessName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{seller.name}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'commissionRate',
      header: 'Commission',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {row.original.commissionRate}%
          </span>
          <Progress value={row.original.commissionRate * 2} className="w-16 h-2" />
        </div>
      ),
    },
    {
      accessorKey: 'totalEarnings',
      header: 'Earnings',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {formatCurrency(row.original.totalEarnings)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Available: {formatCurrency(row.original.availableBalance)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: 'stats',
      header: 'Activity',
      cell: ({ row }) => {
        const stats = getSellerStats(row.original.id);
        return (
          <div className="flex gap-3">
            <Badge variant="secondary" className="flex items-center gap-1 dark:bg-gray-700">
              <Package className="h-3 w-3" />
              {stats.products}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1 dark:bg-gray-700">
              <ShoppingBag className="h-3 w-3" />
              {stats.orders}
            </Badge>
          </div>
        );
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const seller = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="dark:border-gray-700 dark:bg-gray-800">
              <DropdownMenuLabel className="dark:text-gray-300">Actions</DropdownMenuLabel>
              <DropdownMenuSeparator className="dark:border-gray-700" />
              <DropdownMenuItem onClick={() => openViewDialog(seller)} className="dark:text-gray-300">
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openEditDialog(seller)} className="dark:text-gray-300">
                <Edit2 className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleToggleStatus(seller)}
                className={seller.status === 'active' ? 'text-red-600' : 'text-green-600'}
              >
                {seller.status === 'active' ? (
                  <>
                    <Ban className="mr-2 h-4 w-4" />
                    Suspend
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Activate
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ], []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Management"
        description="Manage marketplace sellers and their commissions"
        icon={Store}
        actions={
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-orange-500 to-amber-500">
                <Plus className="mr-2 h-4 w-4" />
                Add Seller
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] dark:border-gray-700 dark:bg-gray-800">
              <DialogHeader>
                <DialogTitle className="dark:text-white">Add New Seller</DialogTitle>
                <DialogDescription className="dark:text-gray-400">
                  Create a new seller account
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleAddSeller)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter business name" {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Contact Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter contact name" {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="seller@example.com" {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+91-9876543210" {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="commissionRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Commission Rate (%)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min={0} 
                            max={50} 
                            {...field} 
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-300">Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="dark:border-gray-700 dark:bg-gray-800">
                            <SelectItem value="active" className="dark:text-white">Active</SelectItem>
                            <SelectItem value="inactive" className="dark:text-white">Inactive</SelectItem>
                            <SelectItem value="suspended" className="dark:text-white">Suspended</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500">
                      Create Seller
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Sellers</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {sellers.filter(s => s.status === 'active').length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
              <IndianRupee className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(sellers.reduce((acc, s) => acc + s.totalEarnings, 0))}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
              <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Commission</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {(sellers.reduce((acc, s) => acc + s.commissionRate, 0) / sellers.length).toFixed(1)}%
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900">
              <Store className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Sellers</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{sellers.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sellers Table */}
      <Card className="dark:border-gray-700 dark:bg-gray-800">
        <CardContent className="p-6">
          <DataTable
            columns={columns}
            data={sellers}
            searchKey="businessName"
            searchPlaceholder="Search sellers..."
            pageSize={5}
          />
        </CardContent>
      </Card>

      {/* View Seller Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px] dark:border-gray-700 dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Seller Details</DialogTitle>
          </DialogHeader>
          {selectedSeller && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={selectedSeller.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedSeller.id}`}
                  alt={selectedSeller.name}
                  className="h-16 w-16 rounded-full"
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedSeller.businessName}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedSeller.name}</p>
                  <StatusBadge status={selectedSeller.status} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedSeller.email}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedSeller.phone}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Commission Rate</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedSeller.commissionRate}%</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">GST Number</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedSeller.gstNumber || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-orange-50 p-4 text-center dark:bg-orange-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</p>
                  <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                    {formatCurrency(selectedSeller.totalEarnings)}
                  </p>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(selectedSeller.availableBalance)}
                  </p>
                </div>
                <div className="rounded-lg bg-yellow-50 p-4 text-center dark:bg-yellow-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                    {formatCurrency(selectedSeller.pendingBalance)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">Business Address</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedSeller.businessAddress}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px] dark:border-gray-700 dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Edit Seller</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Update seller details and commission
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditSeller)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-gray-300">Business Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-gray-300">Contact Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-gray-300">Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="commissionRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-gray-300">Commission Rate (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        max={50} 
                        {...field} 
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="dark:border-gray-700 dark:bg-gray-800 dark:text-white" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="dark:text-gray-300">Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="dark:border-gray-700 dark:bg-gray-800">
                        <SelectItem value="active" className="dark:text-white">Active</SelectItem>
                        <SelectItem value="inactive" className="dark:text-white">Inactive</SelectItem>
                        <SelectItem value="suspended" className="dark:text-white">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500">
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
