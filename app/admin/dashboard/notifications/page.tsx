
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

const deliveryNames: Record<string, string> = {
  pending: "待发送",
  sent: "已发送",
  failed: "发送失败",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const [savingId, setSavingId] = useState<number | null>(null);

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

  async function updateStatus(id: number, delivery_status: string) {
    try {
      setSavingId(id);
      setMessage("");

      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, delivery_status }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "更新通知状态失败");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, delivery_status }
            : item
        )
      );

      setMessage("通知状态更新成功");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "更新失败"
      );
    } finally {
      setSavingId(null);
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

  const buttonStyle = (background: string): React.CSSProperties => ({
    padding: "9px 13px",
    borderRadius: "7px",
    border: "none",
    background,
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "bold",
  });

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
        <h1 style={{ color: "#168044" }}>订单通知管理</h1>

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
          <p style={{ color: "#168044", margin: "12px 0" }}>
            {message}
          </p>
        )}

        {!loading && filteredNotifications.length === 0 && (
          <div style={cardStyle}>暂无通知记录</div>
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
                {deliveryNames[item.delivery_status] || item.delivery_status}
              </span>
            </div>

            <p>顾客电话：{item.phone}</p>
            <p>订单状态：{statusNames[item.status] || item.status}</p>

            <div
              style={{
                background: "#f5faf6",
                padding: "12px",
                borderRadius: "8px",
                marginTop: "12px",
              }}
            >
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

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "14px",
              }}
            >
              <button
                disabled={savingId === item.id}
                onClick={() => updateStatus(item.id, "sent")}
                style={{
                  ...buttonStyle("#168044"),
                  opacity: savingId === item.id ? 0.5 : 1,
                }}
              >
                {savingId === item.id ? "处理中..." : "✓ 标记为已发送"}
              </button>

              <button
                disabled={savingId === item.id}
                onClick={() => updateStatus(item.id, "failed")}
                style={{
                  ...buttonStyle("#c2413b"),
                  opacity: savingId === item.id ? 0.5 : 1,
                }}
              >
                标记为发送失败
              </button>

              <button
                disabled={savingId === item.id}
                onClick={() => updateStatus(item.id, "pending")}
                style={{
                  ...buttonStyle("#648477"),
                  opacity: savingId === item.id ? 0.5 : 1,
                }}
              >
                重新设为待发送
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
