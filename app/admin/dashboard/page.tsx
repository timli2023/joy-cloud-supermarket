```tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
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
    <main
      style={{
        minHeight: "100vh",
        padding: "30px",
        background: "#f0f7f1",
        fontFamily: "Arial",
        color: "#18352a",
      }}
    >
      <h1 style={{ color: "#168044" }}>JOY CLOUD</h1>
      <h2>超市管理后台</h2>

      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          marginTop: "25px",
          border: "1px solid #e0eee3",
        }}
      >
        <h3>欢迎进入管理后台</h3>
        <p>管理员登录验证成功。</p>

        <Link
          href="/admin/dashboard/notifications"
          style={{
            display: "inline-block",
            marginTop: "12px",
            padding: "12px 22px",
            background: "#168044",
            color: "white",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          📩 订单通知管理
        </Link>
      </div>

      <OrderManager />

      <ProductManager />

      <CategoryManager />
    </main>
  );
}
```
