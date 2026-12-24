
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import ProductManager from "./ProductManager";
import OrderManager from "./OrderManager";
import CategoryManager from "./CategoryManager";
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!verifyAdminToken(token)) {
    redirect("/admin");
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: "30px",
      background: "#f5f5f5",
      fontFamily: "Arial"
    }}>
      <h1>JOY CLOUD</h1>
      <h2>超市管理后台</h2>

      <div style={{
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        marginTop: "25px"
      }}>
        <h3>欢迎进入管理后台</h3>
        <p>管理员登录验证成功。</p>
      </div>

     <OrderManager />

<ProductManager />

<CategoryManager />
    </main>
  );
}
