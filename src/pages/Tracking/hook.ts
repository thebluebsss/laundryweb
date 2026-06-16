import { useState, useEffect } from 'react';
import { LaundryOrder, OrderStatus } from '../../types';

export const useTracking = () => {
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  // Hydrate local storage
  const loadOrders = () => {
    const cached = localStorage.getItem('sachse_laundry_orders');
    const cachedProfile = localStorage.getItem('sachse_user_profile');
    let currentUserId = '';
    if (cachedProfile) {
      try {
        const parsed = JSON.parse(cachedProfile);
        currentUserId = parsed.id || parsed._id || parsed.username || '';
      } catch (e) {}
    }

    if (cached) {
      try {
        const parsed = JSON.parse(cached) as LaundryOrder[];
        const filtered = parsed.filter(o => o.userId === currentUserId);
        setOrders(filtered);
        if (filtered.length > 0 && (!selectedOrderId || !filtered.some(f => f.id === selectedOrderId))) {
          setSelectedOrderId(filtered[0].id);
        }
      } catch (e) {
        setOrders([]);
      }
    } else {
      setOrders([]);
    }
  };

  useEffect(() => {
    loadOrders();
    // Re-verify updates
    window.addEventListener('storage', loadOrders);
    return () => {
      window.removeEventListener('storage', loadOrders);
    };
  }, [selectedOrderId]);

  const saveOrders = (updatedList: LaundryOrder[]) => {
    const cached = localStorage.getItem('sachse_laundry_orders');
    let masterList: LaundryOrder[] = [];
    if (cached) {
      try {
        masterList = JSON.parse(cached) as LaundryOrder[];
      } catch (e) {}
    }

    const cachedProfile = localStorage.getItem('sachse_user_profile');
    let currentUserId = '';
    if (cachedProfile) {
      try {
        const parsed = JSON.parse(cachedProfile);
        currentUserId = parsed.id || parsed._id || parsed.username || '';
      } catch (e) {}
    }

    let finalMaster: LaundryOrder[] = [];
    if (updatedList.length === 0) {
      // Clear history means remove current user's orders from master
      finalMaster = masterList.filter(item => item.userId !== currentUserId);
    } else {
      // Keep other users' orders and join with current user's updated list
      const otherUsersOrders = masterList.filter(item => item.userId !== currentUserId);
      finalMaster = [...updatedList, ...otherUsersOrders];
    }

    localStorage.setItem('sachse_laundry_orders', JSON.stringify(finalMaster));
    setOrders(updatedList);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status };
      }
      return o;
    });
    saveOrders(updated);
  };

  const handleCancelOrder = (orderId: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: 'cancelled' as OrderStatus };
      }
      return o;
    });
    saveOrders(updated);
  };

  const handleClearHistory = () => {
    if (window.confirm('Quý khách có thực sự muốn dọn sạch lịch sử giặt là đã hiển thị trên trình duyệt này?')) {
      saveOrders([]);
      setSelectedOrderId('');
    }
  };

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || (orders.length > 0 ? orders[0] : undefined);

  return {
    orders,
    selectedOrderId,
    setSelectedOrderId,
    selectedOrder,
    handleUpdateOrderStatus,
    handleCancelOrder,
    handleClearHistory
  };
};
