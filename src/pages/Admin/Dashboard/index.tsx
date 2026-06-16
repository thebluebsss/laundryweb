import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAdminDashboard } from './hook';
import { OrderStatus } from '../../../types';
import { DashboardKpis } from './components/DashboardKpis';
import { RevenueChart } from './components/RevenueChart';
import { OrdersTable } from './components/OrdersTable';
import { AdminOrderModal } from './components/AdminOrderModal';

export const AdminDashboard: React.FC = () => {
  const {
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
  } = useAdminDashboard();

  const statuses: { value: OrderStatus; label: string; color: string }[] = [
    { value: 'pending', label: 'Chờ lấy đồ', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { value: 'sorting', label: 'Phân loại đồ', color: 'bg-orange-100 text-orange-800 border-orange-200' },
    { value: 'washing', label: 'Đang giặt sấy', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { value: 'ironing', label: 'Là ủi phẳng', color: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200' },
    { value: 'delivering', label: 'Đang giao hàng', color: 'bg-violet-100 text-violet-800 border-violet-200' },
    { value: 'completed', label: 'Hoàn tất', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { value: 'cancelled', label: 'Đã hủy', color: 'bg-rose-100 text-rose-800 border-rose-200' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header section admin controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="text-blue-600 w-7 h-7" />
            Cổng Điều Hành Lồng Giặt Vô Trùng
          </h2>
          <p className="text-xs text-slate-500 mt-1">Cập nhật đơn hàng giặt sấy của khách hàng toàn cơ sở theo thời gian thực.</p>
        </div>
      </div>

      {/* KPI Stats cards */}
      <DashboardKpis
        totalRevenue={totalRevenue}
        activeOrdersCount={activeOrdersCount}
        completedOrdersCount={completedOrdersCount}
        garmentsVolumeCount={garmentsVolumeCount}
      />

      {/* Analytics Grid section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Recharts chart (5 cols) */}
        <div className="lg:col-span-5">
          <RevenueChart chartData={chartData} />
        </div>

        {/* Action orders table (7 cols) */}
        <div className="lg:col-span-7">
          <OrdersTable
            filteredOrders={filteredOrders}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            statuses={statuses}
            onSelectOrder={setSelectedOrderDetails}
          />
        </div>

      </div>

      {/* Order status supervisor modal */}
      {selectedOrderDetails && (
        <AdminOrderModal
          orderDetails={selectedOrderDetails}
          onClose={() => setSelectedOrderDetails(undefined)}
          statuses={statuses}
          handleUpdateStatus={handleUpdateStatus}
        />
      )}

    </div>
  );
};
