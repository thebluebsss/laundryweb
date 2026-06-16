import { useNavigate } from "react-router-dom";
import { LoginFormCard, FormAdminLoginType } from "./components/LoginFormCard";
import { useState } from "react";

export const AdminLogin = () => {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState("");

  const handleAdminAuth = (data: FormAdminLoginType) => {
    if (
      data.username.trim() === "admin" &&
      data.password.trim() === "admin123"
    ) {
      localStorage.setItem("sachse_admin_token", "activated");
      setErrorMsg("");

      // Trigger event to notify header
      window.dispatchEvent(new Event("storage"));

      navigate("/admin/dashboard");
    } else {
      setErrorMsg("Tài khoản mật khẩu quản trị viên chưa chính xác.");
    }
  };

  return (
    <div className="min-h-[500px] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 rounded-3xl border border-slate-100 my-4">
      <LoginFormCard
        onSubmit={handleAdminAuth}
        errorReturnApi={errorMsg}
        onBack={() => navigate("/")}
      />
    </div>
  );
};
