
"use client";

import { useState } from "react";

type Language = "zh" | "en" | "ar";

type OrderResult = {
  order_number: string;
  status: string;
  fulfillment_method: string;
  subtotal: number;
  currency: string;
  created_at: string;
  items: {
    product_name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }[];
};

const translations = {
  zh: {
    title: "订单查询",
    subtitle: "查询您的超市订单最新状态",
    number: "订单编号",
    phone: "下单电话号码",
    search: "查询订单",
    searching: "正在查询...",
    numberPlaceholder: "例如：JC-1798130634486",
    phonePlaceholder: "请输入下单时的电话号码",
    required: "请填写订单编号和电话号码",
    notFound: "没有找到订单，请检查订单编号和电话号码",
    error: "查询失败，请稍后重试",
    result: "订单详情",
    status: "订单状态",
    method: "配送方式",
    delivery: "送货上门",
    pickup: "到店自取",
    amount: "订单金额",
    date: "下单时间",
    items: "商品明细",
    quantity: "数量",
    unitPrice: "单价",
    total: "小计",
    statuses: {
      pending: "待确认",
      confirmed: "已确认",
      preparing: "正在准备",
      completed: "已完成",
      cancelled: "已取消",
    },
  },
  en: {
    title: "Track Your Order",
    subtitle: "Check the latest status of your supermarket order",
    number: "Order Number",
    phone: "Phone Number",
    search: "Track Order",
    searching: "Searching...",
    numberPlaceholder: "Example: JC-1798130634486",
    phonePlaceholder: "Phone number used when ordering",
    required: "Please enter your order number and phone number",
    notFound: "Order not found. Please check your details.",
    error: "Search failed. Please try again.",
    result: "Order Details",
    status: "Order Status",
    method: "Fulfillment",
    delivery: "Home Delivery",
    pickup: "Store Pickup",
    amount: "Order Total",
    date: "Order Date",
    items: "Items",
    quantity: "Quantity",
    unitPrice: "Unit Price",
    total: "Subtotal",
    statuses: {
      pending: "Pending",
      confirmed: "Confirmed",
      preparing: "Preparing",
      completed: "Completed",
      cancelled: "Cancelled",
    },
  },
  ar: {
    title: "تتبع الطلب",
    subtitle: "تحقق من آخر حالة لطلبك",
    number: "رقم الطلب",
    phone: "رقم الهاتف",
    search: "بحث عن الطلب",
    searching: "جارٍ البحث...",
    numberPlaceholder: "مثال: JC-1798130634486",
    phonePlaceholder: "رقم الهاتف المستخدم عند الطلب",
    required: "يرجى إدخال رقم الطلب ورقم الهاتف",
    notFound: "لم يتم العثور على الطلب. يرجى التحقق من البيانات.",
    error: "فشل البحث. حاول مرة أخرى.",
    result: "تفاصيل الطلب",
    status: "حالة الطلب",
    method: "طريقة الاستلام",
    delivery: "توصيل إلى المنزل",
    pickup: "استلام من المتجر",
    amount: "إجمالي الطلب",
    date: "تاريخ الطلب",
    items: "المنتجات",
    quantity: "الكمية",
    unitPrice: "سعر الوحدة",
    total: "المجموع",
    statuses: {
      pending: "قيد الانتظار",
      confirmed: "تم التأكيد",
      preparing: "قيد التجهيز",
      completed: "مكتمل",
      cancelled: "ملغي",
    },
  },
};

export default function TrackOrderPage() {
  const [language, setLanguage] = useState<Language>("zh");
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const t = translations[language];
  const isArabic = language === "ar";

  async function searchOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setOrder(null);

    if (!orderNumber.trim() || !phone.trim()) {
      setMessage(t.required);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          order_number: orderNumber.trim(),
          phone: phone.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(
          res.status === 404 ? t.notFound : t.error
        );
        return;
      }

      setOrder(data.order);
    } catch {
      setMessage(t.error);
    } finally {
      setLoading(false);
    }
  }

  function statusLabel(status: string) {
    return (
      t.statuses[status as keyof typeof t.statuses] ||
      status
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5d1",
    borderRadius: "9px",
    fontSize: "15px",
    boxSizing: "border-box",
    marginTop: "7px",
    background: "#ffffff",
    color: "#18352a",
  };

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      style={{
        minHeight: "100vh",
        background: "#f0f7f1",
        padding: "30px 16px",
        color: "#18352a",
      }}
    >
      <div style={{ maxWidth: "650px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <h1 style={{ color: "#168044", fontSize: "30px" }}>
            JOY CLOUD
          </h1>
          <p style={{ color: "#52705e", fontSize: "14px" }}>
            JOY CLOUD SUPERMARKET
          </p>
        </div>

        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          {(["zh", "en", "ar"] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              style={{
                margin: "4px",
                padding: "8px 16px",
                borderRadius: "20px",
                border: "1px solid #168044",
                background: language === lang ? "#168044" : "#fff",
                color: language === lang ? "#fff" : "#168044",
                cursor: "pointer",
              }}
            >
              {lang === "zh" ? "中文" : lang === "en" ? "English" : "العربية"}
            </button>
          ))}
        </div>

        <section
          style={{
            background: "#ffffff",
            padding: "25px",
            borderRadius: "16px",
            boxShadow: "0 5px 20px rgba(20,80,45,0.08)",
          }}
        >
          <h2 style={{ color: "#168044", marginTop: 0 }}>
            {t.title}
          </h2>
          <p style={{ color: "#668071", fontSize: "14px" }}>
            {t.subtitle}
          </p>

          <form onSubmit={searchOrder}>
            <label style={{ display: "block", marginTop: "20px" }}>
              <strong>{t.number}</strong>
              <input
                style={inputStyle}
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder={t.numberPlaceholder}
                autoComplete="off"
              />
            </label>

            <label style={{ display: "block", marginTop: "18px" }}>
              <strong>{t.phone}</strong>
              <input
                style={inputStyle}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                type="tel"
                autoComplete="tel"
                dir="ltr"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "22px",
                background: loading ? "#8db99b" : "#168044",
                color: "#ffffff",
                border: "none",
                borderRadius: "9px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: loading ? "wait" : "pointer",
              }}
            >
              {loading ? t.searching : t.search}
            </button>
          </form>

          {message && (
            <p
              role="alert"
              style={{
                background: "#fff0ef",
                color: "#b42318",
                padding: "12px",
                borderRadius: "8px",
                marginTop: "18px",
              }}
            >
              {message}
            </p>
          )}
        </section>

        {order && (
          <section
            style={{
              background: "#ffffff",
              padding: "25px",
              borderRadius: "16px",
              marginTop: "22px",
              boxShadow: "0 5px 20px rgba(20,80,45,0.08)",
            }}
          >
            <h2 style={{ color: "#168044", marginTop: 0 }}>
              {t.result}
            </h2>

            <p><strong>{t.number}：</strong>{order.order_number}</p>
            <p>
              <strong>{t.status}：</strong>
              <span style={{ color: "#168044", fontWeight: "bold" }}>
                {statusLabel(order.status)}
              </span>
            </p>
            <p>
              <strong>{t.method}：</strong>
              {order.fulfillment_method === "delivery"
                ? t.delivery
                : t.pickup}
            </p>
            <p>
              <strong>{t.date}：</strong>
              {new Date(order.created_at).toLocaleString(
                language === "zh" ? "zh-CN" :
                language === "ar" ? "ar-JO" : "en-US"
              )}
            </p>

            <h3 style={{ color: "#168044", marginTop: "25px" }}>
              {t.items}
            </h3>

            {order.items.map((item, index) => (
              <div
                key={index}
                style={{
                  borderBottom: "1px solid #e3eee6",
                  padding: "12px 0",
                }}
              >
                <strong>{item.product_name}</strong>
                <p style={{ margin: "6px 0", fontSize: "14px" }}>
                  {t.quantity}: {item.quantity}　
                  {t.unitPrice}: {Number(item.unit_price).toFixed(2)} JOD
                </p>
                <p style={{ margin: 0, color: "#168044" }}>
                  {t.total}: {Number(item.line_total).toFixed(2)} JOD
                </p>
              </div>
            ))}

            <h3 style={{ textAlign: "end", color: "#168044" }}>
              {t.amount}: {Number(order.subtotal).toFixed(2)}{" "}
              {order.currency || "JOD"}
            </h3>
          </section>
        )}

        <p style={{ textAlign: "center", color: "#789083", marginTop: "25px", fontSize: "13px" }}>
          Amman, Jordan · JOY CLOUD SUPERMARKET
        </p>
      </div>
    </main>
  );
}
