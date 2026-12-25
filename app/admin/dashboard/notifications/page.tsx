
"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: number;
  order_id: string;
  order_number: string;
  phone: string;
  status: string;
  message_zh: string;
  message_en: string;
  message_ar: string;
  delivery_status: string;
  created_at: string;
};

const statusNames: Record<string, string> = {
  pending: "待确认",
  confirmed: "已确认",
  preparing: "正在准备",
  completed: "已完成",
  cancelled: "已取消",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadNotifications() {
    try {
      setLoading(true);

      const res = await fetch("/api/admin/notifications");
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "读取通知失败");
        return;
      }

      setNotifications(data.notifications || []);
      setMessage("");
    } catch {
      setMessage("网络错误，无法读取通知");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  const filteredNotifications =
    filter === "all"
      ? notifications
      : notifications.filter(
          (item) => item.delivery_status === filter
        );

  const cardStyle: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e0eee3",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "15px",
    boxShadow: "0 3px 12px rgba(20,80,45,0.05)",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f0f7f1",
        padding: "25px 16px",
        color: "#18352a",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <h1 style={{ color: "#168044" }}>
          订单通知管理
        </h1>

        <p style={{ color: "#668071" }}>
          JOY CLOUD SUPERMARKET · 通知记录
        </p>

        <div style={cardStyle}>
          <strong>通知总数：{notifications.length}</strong>

          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              marginTop: "15px",
            }}
          >
            {[
              { value: "all", label: "全部通知" },
              { value: "pending", label: "待发送" },
              { value: "sent", label: "已发送" },
              { value: "failed", label: "发送失败" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                style={{
                  padding: "9px 15px",
                  borderRadius: "20px",
                  border: "1px solid #168044",
                  background:
                    filter === item.value ? "#168044" : "#ffffff",
                  color:
                    filter === item.value ? "#ffffff" : "#168044",
                  cursor: "pointer",
                }}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={loadNotifications}
              style={{
                padding: "9px 15px",
                borderRadius: "20px",
                border: "none",
                background: "#e0eee3",
                color: "#168044",
                cursor: "pointer",
              }}
            >
              刷新
            </button>
          </div>
        </div>

        {loading && <p>正在加载通知...</p>}

        {message && (
          <p style={{ color: "#b42318" }}>{message}</p>
        )}

        {!loading && !message && filteredNotifications.length === 0 && (
          <div style={cardStyle}>
            暂无通知记录
          </div>
        )}

        {filteredNotifications.map((item) => (
          <article key={item.id} style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <strong style={{ color: "#168044" }}>
                {item.order_number}
              </strong>

              <span
                style={{
                  background: "#e8f5e9",
                  color: "#168044",
                  padding: "5px 10px",
                  borderRadius: "15px",
                  fontSize: "13px",
                }}
              >
                {item.delivery_status === "pending"
                  ? "待发送"
                  : item.delivery_status === "sent"
                  ? "已发送"
                  : item.delivery_status === "failed"
                  ? "发送失败"
                  : item.delivery_status}
              </span>
            </div>

            <p>顾客电话：{item.phone}</p>
            <p>订单状态：{statusNames[item.status] || item.status}</p>

            <div style={{ background: "#f5faf6", padding: "12px", borderRadius: "8px", marginTop: "12px" }}>
              <p><strong>中文通知</strong></p>
              <p>{item.message_zh}</p>

              <hr style={{ border: 0, borderTop: "1px solid #e0eee3" }} />

              <p><strong>English</strong></p>
              <p>{item.message_en}</p>

              <hr style={{ border: 0, borderTop: "1px solid #e0eee3" }} />

              <p><strong>العربية</strong></p>
              <p dir="rtl">{item.message_ar}</p>
            </div>

            <p style={{ color: "#789083", fontSize: "12px" }}>
              创建时间：{new Date(item.created_at).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
