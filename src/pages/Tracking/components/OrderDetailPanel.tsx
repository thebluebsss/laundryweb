import React from 'react';
import { 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  Play, 
  ArrowRight,
  CalendarCheck,
  PackageX
} from 'lucide-react';
import { LaundryOrder, OrderStatus } from '../../../types';
import { Box, Button } from '@mui/material';

interface OrderDetailPanelProps {
  selectedOrder: LaundryOrder;
  statuses: { value: OrderStatus; label: string; desc: string; icon: any; color: string }[];
  handleCancelOrder: (id: string) => void;
  handleUpdateOrderStatus: (id: string, status: OrderStatus) => void;
}

export const OrderDetailPanel: React.FC<OrderDetailPanelProps> = ({
  selectedOrder,
  statuses,
  handleCancelOrder,
  handleUpdateOrderStatus
}) => {
  const getStatusStepIndex = (status: OrderStatus) => {
    if (status === 'cancelled') return -1;
    return statuses.findIndex(s => s.value === status);
  };

  const currentStepIdx = getStatusStepIndex(selectedOrder.status);

  const formatPrice = (num: number) => {
    return num.toLocaleString('vi-VN') + ' đ';
  };

  return (
    <Box id="tracking-detail-panel" className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col gap-6">
      {/* Header review */}
      <Box className="flex flex-col md:flex-row md:items-center md:justify-between pb-5 border-b border-slate-100 gap-4">
        <Box>
          <Box className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full tracking-wider inline-block">
              Vị trí vận đơn: #{selectedOrder.id.toUpperCase()}
            </span>
            {selectedOrder.status === 'cancelled' && (
              <span className="text-[10px] font-black uppercase bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded tracking-wider inline-block">
                Đã hủy
              </span>
            )}
          </Box>
          <h3 className="text-base md:text-lg font-black text-slate-850 m-0 mt-2 text-slate-800">
            Mã Vận Đơn: {selectedOrder.customerName}
          </h3>
          <p className="text-xs text-slate-400 m-0 mt-1 flex items-center gap-1.5">
            <Clock style={{ width: '14px', height: '14px' }} />
            Yêu cầu lập: {new Date(selectedOrder.createdAt).toLocaleDateString('vi-VN')} lúc {new Date(selectedOrder.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'})}
          </p>
        </Box>

        {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
          <Button
            onClick={() => handleCancelOrder(selectedOrder.id)}
            variant="outlined"
            sx={{
              py: 0.8,
              px: 2,
              fontSize: '11px',
              fontStyle: 'normal',
              fontWeight: '700',
              fontFamily: 'var(--font-sans)',
              textTransform: 'none',
              borderRadius: '12px',
              color: 'error.main',
              borderColor: 'error.light',
              '&:hover': {
                bgcolor: 'error.50',
                borderColor: 'error.main'
              }
            }}
          >
            Hủy đặt lịch này
          </Button>
        )}
      </Box>

      {/* Vertical timeline visualization */}
      {selectedOrder.status === 'cancelled' ? (
        <Box className="p-8 text-center bg-rose-50/30 border border-rose-100 rounded-2xl flex flex-col items-center gap-4 text-slate-650">
          <PackageX style={{ width: '44px', height: '44px', color: '#f43f5e', marginLeft: 'auto', marginRight: 'auto' }} />
          <Box>
            <h4 className="text-sm font-bold text-slate-800 m-0">
              Đơn hàng này đã bị hủy bỏ
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed m-0 mt-1.5">
              Đơn dịch vụ đã được ghi nhận tình trạng hủy. Sự cố này thường do lỗi đặt trùng lặp thời gian hoặc điều chỉnh quần áo trực tiếp. Nếu có thắc mắc, vui lòng liên hệ hotline tổng đài hỗ trợ 24/7.
            </p>
          </Box>
        </Box>
      ) : (
        <Box>
          <Box className="relative border-l border-slate-100 pl-8 ml-3 flex flex-col gap-6">
            {statuses.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              
              return (
                <Box key={step.value} className="relative">
                  <Box className={`absolute -left-[45px] top-[2px] w-6 h-6 rounded-full border flex items-center justify-center transition-all duration-300 ${
                    isDone 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : isCurrent 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 animate-pulse' 
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <Icon style={{ width: '12px', height: '12px' }} />
                  </Box>

                  <Box className="flex flex-col gap-1">
                    <div className={`text-xs md:text-sm font-bold transition-colors flex items-center gap-2 ${
                      isDone 
                        ? 'text-slate-400 line-through font-normal' 
                        : isCurrent 
                          ? 'text-blue-600' 
                          : 'text-slate-700'
                    }`}>
                      <span>{step.label}</span>
                      {isCurrent && (
                        <span className="text-[8px] font-black tracking-wider uppercase bg-blue-50 text-blue-600 border border-blue-100 px-1.5 py-0.5 rounded">
                          Đang thực hiện
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal m-0 max-w-lg">
                      {step.desc}
                    </p>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Simulation Control Board of states */}
      {selectedOrder.status !== 'cancelled' && (
        <Box className="p-5 bg-slate-950 text-white rounded-2xl border border-slate-900 flex flex-col gap-4 relative overflow-hidden shadow-lg shadow-slate-950/20">
          <Box style={{ position: 'absolute', top: 0, right: 0, transform: 'translate(8px, -8px)', opacity: 0.05, pointerEvents: 'none' }}>
            <Play style={{ width: '96px', height: '96px' }} />
          </Box>
          
          <Box className="flex justify-between items-center pb-3 border-b border-slate-800">
            <Box className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full inline-block bg-blue-400 animate-pulse" />
              <span className="text-[9px] font-black uppercase text-blue-400 tracking-wider">
                Bảng mô phỏng trạng thái (Shipper + Máy giặt)
              </span>
            </Box>
            <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
              Chế độ Demo
            </span>
          </Box>

          <p className="text-[11px] text-slate-400 leading-normal m-0">
            Sử dụng các phím điều khiển bên dưới để giả lập hành vi kéo thả đơn từ bên phía cơ sở lồng giặt của tiệm:
          </p>

          <Box className="flex flex-wrap gap-2 pt-1">
            {statuses.map((step, idx) => {
              const isAble = idx !== currentStepIdx;
              return (
                <Button
                  key={step.value}
                  onClick={() => handleUpdateOrderStatus(selectedOrder.id, step.value)}
                  disabled={!isAble}
                  variant="outlined"
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    fontSize: '11px',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: '700',
                    textTransform: 'none',
                    borderRadius: '8px',
                    borderColor: '#334155',
                    color: !isAble ? '#60a5fa' : '#ffffff',
                    bgcolor: !isAble ? 'rgba(37,99,235,0.1)' : '#1e293b',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#334155',
                      borderColor: '#475569'
                    },
                    '&.Mui-disabled': {
                      borderColor: 'rgba(59,130,246,0.1)',
                      color: '#93c5fd'
                    }
                  }}
                  endIcon={<ArrowRight style={{ width: '12px', height: '12px' }} />}
                >
                  {step.label}
                </Button>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Sub garment lists receipt content */}
      <Box className="border-t border-slate-100 pt-5 flex flex-col gap-4">
        <h4 className="text-[11px] font-black text-slate-450 text-slate-400 uppercase tracking-widest flex items-center gap-1.5 m-0 header-title">
          <CalendarCheck style={{ width: '16px', height: '16px', color: '#94a3b8' }} />
          Thông tin chi tiết gói vận đơn
        </h4>

        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Box className="flex flex-col gap-2.5 p-4 bg-slate-50 border border-slate-200/40 rounded-2xl">
            <h5 className="text-[11px] font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-200/50 m-0 mb-1">
              Giao Nhận Tại Nhà
            </h5>
            <p className="flex items-center gap-2 text-xs text-slate-600 m-0 leading-relaxed">
              <User style={{ width: '14px', height: '14px', color: '#94a3b8', flexShrink: 0 }} />
              Người đặt: <span className="font-semibold text-slate-800">{selectedOrder.customerName}</span>
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-600 m-0 leading-relaxed">
              <Phone style={{ width: '14px', height: '14px', color: '#94a3b8', flexShrink: 0 }} />
              Điện thoại: <span className="font-semibold text-slate-800">{selectedOrder.phoneNumber}</span>
            </p>
            <p className="flex items-start gap-2 text-xs text-slate-600 m-0 leading-relaxed">
              <MapPin style={{ width: '14px', height: '14px', color: '#94a3b8', flexShrink: 0, marginTop: '2px' }} />
              <span>Địa chỉ gom: <span className="font-semibold text-slate-800">{selectedOrder.address}, {selectedOrder.district}</span></span>
            </p>
          </Box>

          <Box className="flex flex-col gap-2.5 p-4 bg-slate-50 border border-slate-200/40 rounded-2xl">
            <h5 className="text-[11px] font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-200/50 m-0 mb-1">
              Thời Gian Khớp Lịch
            </h5>
            <p className="text-xs text-slate-600 m-0 leading-relaxed">
              Thu gom: <span className="font-semibold text-slate-800">{selectedOrder.pickupTime}</span> ngày <span className="font-semibold text-slate-800">{new Date(selectedOrder.pickupDate).toLocaleDateString('vi-VN')}</span>
            </p>
            <p className="text-xs text-slate-600 m-0 leading-relaxed">
              Trả sạch: <span className="font-semibold text-slate-800">{selectedOrder.deliveryTime}</span> ngày <span className="font-semibold text-slate-800">{new Date(selectedOrder.deliveryDate).toLocaleDateString('vi-VN')}</span>
            </p>
            {selectedOrder.notes && (
              <div className="text-[11px] text-orange-700 bg-orange-50/50 border border-orange-100/40 p-2.5 rounded-xl leading-normal font-medium mt-1">
                <strong>Ghi chú thợ:</strong> &ldquo;{selectedOrder.notes}&rdquo;
              </div>
            )}
          </Box>
        </Box>

        {/* Pricing and list checkout */}
        <Box className="border border-slate-100 rounded-2xl p-4 flex flex-col gap-3">
          <h5 className="text-[11px] font-black text-slate-850 text-slate-800 uppercase tracking-wider m-0">
            Sản phẩm bao gồm ({selectedOrder.items.length})
          </h5>
          <Box className="flex flex-col gap-2">
            {selectedOrder.items.map((item) => (
              <Box key={item.serviceId} className="flex justify-between items-center text-xs pb-1.5 border-b border-dashed border-slate-100/80 last:border-0 last:pb-0">
                <span className="text-slate-600">
                  {item.serviceName} <span className="text-slate-400">({item.quantity} {item.unitName})</span>
                </span>
                <span className="font-bold text-slate-850 text-slate-800">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </Box>
            ))}
          </Box>

          <Box className="border-t border-slate-100 pt-3 flex justify-between items-baseline gap-2">
            <span className="text-xs font-bold text-slate-550 text-slate-650">Cần thanh toán khi nhận đồ sạch:</span>
            <span className="text-lg font-black text-blue-600">
              {formatPrice(selectedOrder.totalPrice)}
            </span>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
