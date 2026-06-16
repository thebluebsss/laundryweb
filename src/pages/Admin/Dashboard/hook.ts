import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LaundryOrder, OrderStatus } from '../../../types';

export const useAdminDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<LaundryOrder | undefined>(undefined);

  const checkToken = () => {
    const token = localStorage.getItem('sachse_admin_token');
    if (token !== 'activated') {
      navigate('/admin');
    }
  };

  const loadDashboardOrders = () => {
    const cached = localStorage.getItem('sachse_laundry_orders');
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as LaundryOrder[];
        setOrders(parsed);
      } catch (e) {
        setOrders([]);
      }
    }
  };

  useEffect(() => {
    checkToken();
    loadDashboardOrders();
  }, [navigate]);

  const handleUpdateStatus = (orderId: string, nextStatus: OrderStatus) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: nextStatus };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem('sachse_laundry_orders', JSON.stringify(updated));
    if (selectedOrderDetails?.id === orderId) {
      setSelectedOrderDetails(updated.find(o => o.id === orderId));
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('sachse_admin_token');
    navigate('/admin');
  };

  // Filter application
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          order.phoneNumber.includes(searchQuery) ||
                          order.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ? true : order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate high-level metrics
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const activeOrdersCount = orders
    .filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

  const completedOrdersCount = orders
    .filter(o => o.status === 'completed').length;

  const garmentsVolumeCount = orders
    .filter(o => o.status !== 'completed' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0), 0);

  // Recharts metric generation for visual insights
  const serviceStatsMap: Record<string, number> = {
    'wash_fold': 0,
    'dry_clean': 0,
    'heavy_items': 0,
    'special_care': 0
  };

  orders.filter(o => o.status === 'completed').forEach(o => {
    o.items.forEach(item => {
      // Find category in service data or mock split
      // We will aggregate by item.serviceId pattern
      if (item.serviceId.includes('wash_fold') || item.serviceId.includes('wash')) {
        serviceStatsMap.wash_fold += item.unitPrice * item.quantity;
      } else if (item.serviceId.includes('dry') || item.serviceId.includes('suit') || item.serviceId.includes('dress') || item.serviceId.includes('dry_clean')) {
        serviceStatsMap.dry_clean += item.unitPrice * item.quantity;
      } else if (item.serviceId.includes('bed') || item.serviceId.includes('blanket') || item.serviceId.includes('heavy')) {
        serviceStatsMap.heavy_items += item.unitPrice * item.quantity;
      } else {
        serviceStatsMap.special_care += item.unitPrice * item.quantity;
      }
    });
  });

  const chartData = [
    { name: 'Giặt Sấy Phổ Thông', revenue: serviceStatsMap.wash_fold },
    { name: 'Giặt Hấp Thượng Hạng', revenue: serviceStatsMap.dry_clean },
    { name: 'Chăn Mền / Ga Giường', revenue: serviceStatsMap.heavy_items },
    { name: 'Vệ Sinh Giày Hiệu', revenue: serviceStatsMap.special_care }
  ];

  return {
    orders,
    filteredOrders,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedOrderDetails,
    setSelectedOrderDetails,
    handleUpdateStatus,
    handleAdminLogout,
    totalRevenue,
    activeOrdersCount,
    completedOrdersCount,
    garmentsVolumeCount,
    chartData
  };
};
