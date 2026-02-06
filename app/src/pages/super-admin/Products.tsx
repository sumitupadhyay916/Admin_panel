import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { mockProducts } from '@/services/mockData';
import type { Product } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';
import { 
  Package,
  Eye,
  CheckCircle,
  XCircle,
  Star,
  MoreHorizontal,
  Filter,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function ProductsManagement() {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const handleApproveProduct = (productId: string) => {
    setProducts(products.map(p => 
      p.id === productId ? { ...p, status: 'active' as const } : p
    ));
  };

  const handleRejectProduct = (productId: string) => {
    setProducts(products.map(p => 
      p.id === productId ? { ...p, status: 'rejected' as const } : p
    ));
  };

  const handleToggleFeatured = (productId: string) => {
    setProducts(products.map(p => 
      p.id === productId ? { ...p, isFeatured: !p.isFeatured } : p
    ));
  };

  const openViewDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsViewDialogOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const columns: ColumnDef<Product>[] = useMemo(() => [
    {
      id: 'select',
      header: ({ table }: { table: { getIsAllPageRowsSelected: () => boolean; toggleAllPageRowsSelected: (value: boolean) => void } }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value: boolean) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }: { row: { getIsSelected: () => boolean; toggleSelected: (value: boolean) => void } }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value: boolean) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'name',
      header: 'Product',
      cell: ({ row }: { row: { original: Product } }) => {
        const product = row.original;
        return (
          <div className="flex items-center gap-3">
            <img
              src={product.images[0] || 'https://via.placeholder.com/50'}
              alt={product.name}
              className="h-12 w-12 rounded-lg object-cover"
            />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{product.sellerName}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'deity',
      header: 'Deity',
      cell: ({ row }: { row: { original: Product } }) => (
        <Badge variant="outline" className="dark:border-gray-600 dark:text-gray-300">
          {row.original.deity}
        </Badge>
      ),
    },
    {
      accessorKey: 'material',
      header: 'Material',
      cell: ({ row }: { row: { original: Product } }) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {row.original.material}
        </span>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }: { row: { original: Product } }) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {formatCurrency(row.original.price)}
          </p>
          {row.original.comparePrice && (
            <p className="text-xs text-gray-500 line-through">
              {formatCurrency(row.original.comparePrice)}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'stockQuantity',
      header: 'Stock',
      cell: ({ row }: { row: { original: Product } }) => {
        const product = row.original;
        const isLowStock = product.stockQuantity <= product.lowStockThreshold;
        return (
          <div className="flex items-center gap-2">
            <span className={`text-sm ${isLowStock ? 'text-red-600 font-medium' : 'text-gray-600 dark:text-gray-400'}`}>
              {product.stockQuantity}
            </span>
            {isLowStock && (
              <Badge variant="destructive" className="text-xs">Low</Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'rating',
      header: 'Rating',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm text-gray-900 dark:text-white">
            {row.original.rating}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            ({row.original.reviewCount})
          </span>
        </div>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const product = row.original;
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
              <DropdownMenuItem onClick={() => openViewDialog(product)} className="dark:text-gray-300">
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              {product.status === 'pending' && (
                <>
                  <DropdownMenuItem 
                    onClick={() => handleApproveProduct(product.id)}
                    className="text-green-600"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleRejectProduct(product.id)}
                    className="text-red-600"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem onClick={() => handleToggleFeatured(product.id)} className="dark:text-gray-300">
                <Star className={`mr-2 h-4 w-4 ${product.isFeatured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                {product.isFeatured ? 'Remove Featured' : 'Mark Featured'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ], []);

  const pendingCount = products.filter(p => p.status === 'pending').length;
  const lowStockCount = products.filter(p => p.stockQuantity <= p.lowStockThreshold).length;
  const featuredCount = products.filter(p => p.isFeatured).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Products"
        description="Manage all products across the marketplace"
        icon={Package}
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
              <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{products.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-900">
              <CheckCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Approval</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900">
              <Filter className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{lowStockCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
              <Star className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Featured</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{featuredCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products Table */}
      <Card className="dark:border-gray-700 dark:bg-gray-800">
        <CardContent className="p-6">
          <DataTable
            columns={columns}
            data={products}
            searchKey="name"
            searchPlaceholder="Search products..."
            pageSize={10}
          />
        </CardContent>
      </Card>

      {/* View Product Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] dark:border-gray-700 dark:bg-gray-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Product Details</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-6">
              <div className="flex gap-4">
                <img
                  src={selectedProduct.images[0] || 'https://via.placeholder.com/200'}
                  alt={selectedProduct.name}
                  className="h-40 w-40 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{selectedProduct.sellerName}</p>
                  <div className="flex gap-2 mt-2">
                    <StatusBadge status={selectedProduct.status} />
                    {selectedProduct.isFeatured && (
                      <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Featured
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-orange-600 mt-3">
                    {formatCurrency(selectedProduct.price)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Deity</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedProduct.deity}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Material</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedProduct.material}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Dimensions</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedProduct.height}" H × {selectedProduct.weight}g
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Packaging</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedProduct.packagingType}</p>
                </div>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">Description</p>
                <p className="text-gray-900 dark:text-white mt-1">{selectedProduct.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedProduct.occasion.map((occ) => (
                  <Badge key={occ} variant="outline" className="dark:border-gray-600 dark:text-gray-300">
                    {occ}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-orange-50 p-4 text-center dark:bg-orange-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Stock</p>
                  <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                    {selectedProduct.stockQuantity}
                  </p>
                </div>
                <div className="rounded-lg bg-yellow-50 p-4 text-center dark:bg-yellow-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Rating</p>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                    {selectedProduct.rating} ★
                  </p>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-950">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Reviews</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">
                    {selectedProduct.reviewCount}
                  </p>
                </div>
              </div>

              {selectedProduct.fragile && (
                <div className="rounded-lg bg-red-50 p-3 flex items-center gap-2 dark:bg-red-950">
                  <span className="text-red-600 dark:text-red-400 font-medium">⚠️ Fragile Item - Handle with care</span>
                </div>
              )}

              {selectedProduct.handcrafted && (
                <div className="rounded-lg bg-amber-50 p-3 flex items-center gap-2 dark:bg-amber-950">
                  <span className="text-amber-600 dark:text-amber-400 font-medium">✋ Handcrafted with love</span>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
