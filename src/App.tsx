import { useState, useEffect } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import {
  Droplets,
  ShieldCheck,
  LogOut,
  Award,
  CircleUser,
  Heart,
  Phone,
  HelpCircle,
  TrendingUp,
  MapPin,
  CalendarCheck,
  ShoppingBag,
  Info,
  ExternalLink,
} from "lucide-react";

import { Home } from "./pages/Home/index";
import { Booking } from "./pages/Booking/index";
import { Tracking } from "./pages/Tracking/index";
import { PriceInfo } from "./pages/PriceInfo/index";
import { UserAuth } from "./pages/Auth/index";
import { AdminLogin } from "./pages/Login/index";
import { AdminDashboard } from "./pages/Admin/Dashboard/index";
import { Contact } from "./pages/Contact/index";
import { LaundryOrder } from "./types";
import { ToastProvider, useToast } from "./components/Toast";

// Router guard to protect customer endpoints
const PrivateRoute = ({ children }: { children: React.ReactElement }) => {
  const token = localStorage.getItem("sachse_user_token");
  const { showToast } = useToast();
  const location = useLocation();

  useEffect(() => {
    if (!token) {
      showToast(
        "Vui lòng đăng nhập tài khoản khách hàng để thực hiện tác vụ này!",
        "warning",
      );
    }
  }, [token, showToast]);

  if (!token) {
    return (
      <Navigate
        to={`/auth?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  return children;
};

// Inner app wrapper to consume navigation and router states
const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isAdminPage = location.pathname.startsWith("/admin");
  const [isAdminLogged, setIsAdminLogged] = useState(false);
  const [userLogged, setUserLogged] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);

  // Read orders list metadata to populate summary bubble
  const checkMetadata = () => {
    // Read admin status
    const token = localStorage.getItem("sachse_admin_token");
    setIsAdminLogged(token === "activated");

    // Read user status
    const userToken = localStorage.getItem("sachse_user_token");
    const userCached = localStorage.getItem("sachse_user_profile");
    if (userToken && userCached) {
      setUserLogged(true);
      try {
        setUserProfile(JSON.parse(userCached));
      } catch (e) {
        setUserProfile(null);
      }
    } else {
      setUserLogged(false);
      setUserProfile(null);
    }

    // Read active orders count
    const cached = localStorage.getItem("sachse_laundry_orders");
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as LaundryOrder[];
        const active = parsed.filter(
          (o) => o.status !== "completed" && o.status !== "cancelled",
        ).length;
        setActiveOrdersCount(active);
      } catch (e) {
        setActiveOrdersCount(0);
      }
    } else {
      // Seed a realistic default order on first load to make preview lively
      const seedOrder: LaundryOrder = {
        id: "order-seed-1",
        customerName: "Trần Hoàng Long",
        phoneNumber: "0987654321",
        address: "Phòng 403, Chung Cư Kim Liên, Đống Đa",
        district: "Quận Đống Đa, Hà Nội",
        items: [
          {
            serviceId: "wf-regular",
            serviceName: "Giặt Sấy Sấy Khô Thường",
            quantity: 5,
            unitPrice: 15000,
            pricingType: "per_kg",
            unitName: "kg",
          },
          {
            serviceId: "dc-vest",
            serviceName: "Giặt Hấp Áo Vest / Blazer",
            quantity: 2,
            unitPrice: 65000,
            pricingType: "per_item",
            unitName: "cái",
          },
        ],
        pickupDate: new Date(Date.now() - 24 * 3600 * 1000)
          .toISOString()
          .split("T")[0],
        pickupTime: "10:00 - 12:00",
        deliveryDate: new Date(Date.now() + 48 * 3600 * 1000)
          .toISOString()
          .split("T")[0],
        deliveryTime: "14:00 - 16:00",
        notes: "Chỗ áo vest có vết sẫm mực ở nách, giặt giữ phom giúp mình!",
        promoCode: "GIATMOI15",
        discountAmount: 30000,
        subtotal: 205000,
        deliveryFee: 0,
        totalPrice: 175000,
        status: "washing",
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      };
      localStorage.setItem(
        "sachse_laundry_orders",
        JSON.stringify([seedOrder]),
      );
      setActiveOrdersCount(1);
    }
  };

  useEffect(() => {
    checkMetadata();
    // Watch store
    window.addEventListener("storage", checkMetadata);
    return () => {
      window.removeEventListener("storage", checkMetadata);
    };
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("sachse_admin_token");
    setIsAdminLogged(false);
    navigate("/");
  };

  const handleUserLogout = () => {
    localStorage.removeItem("sachse_user_token");
    localStorage.removeItem("sachse_user_profile");
    setUserLogged(false);
    setUserProfile(null);
    showToast("Đăng xuất tài khoản khách hàng thành công!", "info");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans antialiased text-slate-800">
      {/* Absolute backdrop bubbles */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-150/40 bg-blue-100/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-10 right-10 w-80 h-80 bg-indigo-150/30 bg-indigo-100/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Micro promo ribbon on top */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 px-4 text-center text-[10px] md:text-xs font-bold leading-none tracking-widest relative z-50 flex items-center justify-center gap-1">
        <span>
          ✨ ƯU ĐÃI KHAI TRƯƠNG: NHẬP{" "}
          <span className="bg-white/20 px-1.5 py-0.5 rounded font-black">
            GIATMOI15
          </span>{" "}
          GIẢM NGAY 15% TỔNG HOÁ ĐƠN GIẶT LÀ
        </span>
      </div>

      {/* Main app wrap block */}
      <div className="max-w-6xl w-full mx-auto px-4 md:px-6 py-6 flex-1 flex flex-col gap-6 relative z-10">
        {/* Main Branding Header Bar */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <NavLink
              to="/"
              className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-md active:scale-95 transition-all"
            >
              <Droplets className="w-6 h-6 text-blue-400" />
            </NavLink>
            <div>
              <span className="text-[9px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded tracking-widest">
                Tiệm Giặt Đồ Sạch Vô Trùng
              </span>
              <NavLink
                to="/"
                className="block text-xl md:text-2xl font-black text-slate-850 text-slate-900 tracking-tight hover:text-blue-600 transition-colors"
              >
                Giặt Là <span className="text-blue-600">Sạch Sẽ</span>
              </NavLink>
            </div>
          </div>

          {/* Quick status information metrics and Admin portal triggers */}
          <div className="flex items-center gap-3.5 text-xs flex-wrap justify-center">
            <div className="text-right hidden md:block">
              <p className="font-extrabold text-slate-700">
                Dịch vụ tại nhà HN & HCM
              </p>
              <p className="text-slate-400 mt-0.5 text-[11px]">
                Hotline gom đồ:{" "}
                <span className="font-bold text-slate-600">1900-5454-99</span>
              </p>
            </div>

            {/* Unified Login state indicator */}
            {!userLogged && !isAdminLogged ? (
              <NavLink
                to="/auth"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black flex items-center gap-1.5 cursor-pointer transition-all text-xs shadow-md shadow-blue-200/40 hover:scale-102"
              >
                <CircleUser className="w-4 h-4" />
                Đăng Nhập
              </NavLink>
            ) : (
              <div className="flex items-center gap-2 flex-wrap justify-end">
                {userLogged && (
                  <div className="flex items-center gap-2 bg-blue-50/75 border border-blue-100 p-1.5 rounded-xl">
                    <div className="flex items-center gap-1.5 text-blue-800 px-2 font-extrabold text-[11px] md:text-xs">
                      <CircleUser className="w-4 h-4 text-blue-600" />
                      <span className="max-w-[110px] truncate">
                        Chào, {userProfile?.fullName || userProfile?.username}
                      </span>
                    </div>
                    <button
                      onClick={handleUserLogout}
                      className="px-2.5 py-1.5 bg-white hover:bg-rose-50 border border-slate-200 text-slate-650 hover:text-rose-600 hover:border-rose-100 rounded-lg font-bold cursor-pointer transition-colors text-[10px] md:text-[11px]"
                    >
                      Đăng Xuất
                    </button>
                  </div>
                )}

                {isAdminLogged && (
                  <div className="flex items-center gap-1.5">
                    <NavLink
                      to="/admin/dashboard"
                      className={({ isActive }) =>
                        `px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                          isActive
                            ? "bg-indigo-600 text-white border-indigo-700 shadow-sm"
                            : "bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100"
                        }`
                      }
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      Bảng Quản Trị
                    </NavLink>
                    <button
                      onClick={handleLogout}
                      title="Thoát quyền Admin"
                      className="p-2 border border-rose-200 bg-rose-50 text-rose-600 rounded-xl hover:bg-red-100 cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Global Nav Link Tabs for user navigation and flow */}
        {!isAdminPage && (
          <nav className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-1.5">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                    : "text-slate-650 text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              1. Trang Chủ & Ước Tính
            </NavLink>

            {userLogged ? (
              <>
                <NavLink
                  to="/booking"
                  className={({ isActive }) =>
                    `flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                        : "text-slate-650 text-slate-600 hover:bg-slate-50"
                    }`
                  }
                >
                  2. Đăng Ký Đặt Lịch
                </NavLink>

                <NavLink
                  to="/tracking"
                  className={({ isActive }) =>
                    `flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer relative ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                        : "text-slate-650 text-slate-600 hover:bg-slate-50"
                    }`
                  }
                >
                  3. Theo Dõi Đơn Hàng
                  {activeOrdersCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 md:right-3 bg-rose-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                      {activeOrdersCount}
                    </span>
                  )}
                </NavLink>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    showToast(
                      "Vui lòng đăng nhập tài khoản để đặt lịch giặt là nhé!",
                      "warning",
                    );
                    navigate("/login?redirect=/booking");
                  }}
                  className="flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer text-slate-600 hover:bg-slate-50"
                >
                  2. Đăng Ký Đặt Lịch (Cần Đăng Nhập)
                </button>

                <button
                  onClick={() => {
                    showToast(
                      "Vui lòng đăng nhập tài khoản để giám sát đơn hàng nhé!",
                      "warning",
                    );
                    navigate("/auth?redirect=/tracking");
                  }}
                  className="flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer text-slate-600 hover:bg-slate-50"
                >
                  3. Theo Dõi Đơn Hàng (Cần Đăng Nhập)
                </button>
              </>
            )}

            <NavLink
              to="/price-info"
              className={({ isActive }) =>
                `flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                    : "text-slate-650 text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              4. Bảng Giá & Hỏi Đáp
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `flex-1 min-w-[110px] py-3 text-center text-xs md:text-sm font-black rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                    : "text-slate-650 text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              5. Liên Hệ & Góp Ý
            </NavLink>
          </nav>
        )}

        {/* Dynamic Outlet View Container of React Router */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/booking"
              element={
                <PrivateRoute>
                  <Booking />
                </PrivateRoute>
              }
            />

            <Route
              path="/tracking"
              element={
                <PrivateRoute>
                  <Tracking />
                </PrivateRoute>
              }
            />

            <Route path="/price-info" element={<PriceInfo />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<UserAuth />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={<Navigate to="/admin/login" replace />}
            />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            {/* Catch-all */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        {/* Quick bottom cards for additional values on user dashboard context */}
        {!isAdminPage && location.pathname === "/" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-4 border-t border-slate-150 pt-8 border-slate-200">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex gap-3 text-xs md:text-sm text-slate-700">
              <ShieldCheck className="w-6 h-6 text-blue-650 text-blue-600 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-slate-800 text-sm">
                  Điện Nước Khép Kín
                </h4>
                <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                  Bộ lồng lọc Nano gia tăng khí nóng vô trùng, khử nấm mốc cực
                  thơm lâu dài trên từng thớ lụa thô sơ dập mộc.
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex gap-3 text-xs md:text-sm text-slate-700">
              <CalendarCheck className="w-6 h-6 text-indigo-600 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-slate-800 text-sm">
                  Trị Liệu & Phân Loại
                </h4>
                <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                  Đội ngũ kỹ thuật luôn phân chia quần áo màu riêng biệt, chọn
                  hóa phẩm mộc mạc an toàn tuyệt đối với làn da mẫn cảm em bé.
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex gap-3 text-xs md:text-sm text-slate-700">
              <ExternalLink className="w-6 h-6 text-amber-500 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-slate-800 text-sm">
                  Thanh Toán Linh Hoạt
                </h4>
                <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                  Khách hàng chỉ trả tiền mặt hoặc chuyển khoản rảnh tay sau khi
                  chạm tay kiểm đếm quần áo sạch sẽ hoàn toàn tại cổng nhà.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Professional structured Footer block */}
      <footer className="bg-slate-900 text-white mt-12 py-10 border-t border-slate-800 relative z-10 text-xs md:text-sm">
        <div className="max-w-6xl w-full mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Droplets className="w-4 h-4 text-blue-400" />
              </div>
              <h3 className="font-extrabold text-white text-base">
                Hệ Thống Tiệm Giặt Sạch Sẽ
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dịch vụ thu gom và phát trả đồ giặt là vô trùng trọn gói, tiên
              phong mang đến chất lượng sống thảnh thơi, thơm mát cho từng nếp
              nhà thủ đô.
            </p>
          </div>

          <div className="space-y-3 text-xs text-slate-400">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs">
              Liên hệ văn phòng
            </h4>
            <p>
              • Hotline hỗ trợ 24/7:{" "}
              <span className="text-white font-semibold">1900-5454-99</span>
            </p>
            <p>
              • Thư điện tử:{" "}
              <span className="text-white">chamsockhachhang@sachse.vn</span>
            </p>
            <p>
              • Địa chỉ: Shophouse SV12, KĐT Vinhomes Ocean Park, Gia Lâm, Hà
              Nội
            </p>
          </div>

          <div className="space-y-3 text-xs text-slate-400">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs">
              Khu vực phục vụ tập trung
            </h4>
            <p>
              • Hà Nội: Cầu Giấy, Đống Đa, Ba Đình, Hoàn Kiếm, Hai Bà Trưng,
              Thanh Xuân, Nam Từ Liêm.
            </p>
            <p>
              • TP.HCM: Quận 1, Quận 3, Quận 10, Phú Nhuận, Bình Thạnh, Gò Vấp,
              Thủ Đức.
            </p>
          </div>
        </div>

        <div className="max-w-6xl w-full mx-auto px-4 md:px-6 border-t border-slate-800/80 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            © 2026 Giặt Là Sạch Sẽ Việt Nam Co., Ltd. Tất cả quyền lợi bảo lưu.
          </p>
          <div className="flex gap-4">
            <NavLink
              to="/price-info"
              className="hover:text-slate-400 transition-colors"
            >
              Chính sách bảo hiểm 20x
            </NavLink>
            <span>•</span>
            <NavLink
              to="/price-info"
              className="hover:text-slate-400 transition-colors"
            >
              Điều khoản hợp tác
            </NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </Router>
  );
}
