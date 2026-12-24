
"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  fulfillment_method: string;
  delivery_address: string;
  subtotal: number;
  currency: string;
  status: string;
  created_at: string;
  items: OrderItem[];
};

const statusOptions = [
  { value: "pending", label: "待处理" },
  { value: "confirmed", label: "已确认" },
  { value: "preparing", label: "准备中" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
];

export default function OrderManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  async function loadOrders() {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "读取订单失败");
      }

      setOrders(data);
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "读取订单失败"
      );
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    setSavingId(id);
    setMessage("");

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "更新订单状态失败");
      }

      setMessage("订单状态更新成功");
      await loadOrders();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "更新订单状态失败"
      );
    } finally {
      setSavingId(null);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) {
    return <p>正在加载订单...</p>;
  }

  return (
    <section
      style={{
        marginTop: 30,
        padding: 20,
        background: "#f0fdf4",
        borderRadius: 14,
        border: "1px solid #bbf7d0",
      }}
    >
      <h2 style={{ color: "#166534" }}>订单管理</h2>

      <p>订单总数：{orders.length}</p>

      <button
        onClick={loadOrders}
        style={{
          padding: "9px 16px",
          background: "#15803d",
          color: "white",
          border: 0,
          borderRadius: 8,
          cursor: "pointer",
          marginBottom: 15,
        }}
      >
        刷新订单
      </button>

      {message && (
        <p style={{ color: "#166534" }}>{message}</p>
      )}

      {orders.length === 0 ? (
        <p>目前还没有订单。</p>
      ) : (
        <div style={{ display: "grid", gap: 15 }}>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{
                background: "white",
                border: "1px solid #d1fae5",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <strong style={{ color: "#166534" }}>
                  {order.order_number}
                </strong>

                <strong>
                  {Number(order.subtotal).toFixed(2)}{" "}
                  {order.currency || "JOD"}
                </strong>
              </div>

              <p>顾客：{order.customer_name}</p>
              <p>电话：{order.phone}</p>

              <p>
                配送方式：
                {order.fulfillment_method === "delivery"
                  ? "送货上门"
                  : "到店自取"}
              </p>

              {order.fulfillment_method === "delivery" && (
                <p>地址：{order.delivery_address}</p>
              )}

              <p>
                时间：
                {new Date(order.created_at).toLocaleString()}
              </p>

              <label>订单状态：</label>

              <select
                value={order.status}
                disabled={savingId === order.id}
                onChange={(e) =>
                  updateStatus(order.id, e.target.value)
                }
                style={{
                  padding: 9,
                  marginLeft: 8,
                  border: "1px solid #86efac",
                  borderRadius: 7,
                  background: "#f0fdf4",
                }}
              >
                {statusOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              {savingId === order.id && (
                <span> 正在保存...</span>
              )}

              <div style={{ marginTop: 12 }}>
                <button
                  onClick={() =>
                    setSelectedOrder(
                      selectedOrder === order.id ? null : order.id
                    )
                  }
                  style={{
                    padding: "8px 14px",
                    background: "#dcfce7",
                    color: "#166534",
                    border: "1px solid #86efac",
                    borderRadius: 7,
                    cursor: "pointer",
                  }}
                >
                  {selectedOrder === order.id
                    ? "收起商品明细"
                    : "查看商品明细"}
                </button>
              </div>

              {selectedOrder === order.id && (
                <div
                  style={{
                    marginTop: 12,
                    padding: 12,
                    background: "#f0fdf4",
                    borderRadius: 8,
                  }}
                >
                  <strong>订单商品：</strong>

                  {order.items?.length ? (
                    order.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: "8px 0",
                          borderBottom: "1px solid #d1fae5",
                        }}
                      >
                        {item.product_name}
                        {" × "}
                        {item.quantity}
                        {" — "}
                        {Number(item.line_total).toFixed(2)} JOD
                      </div>
                    ))
                  ) : (
                    <p>没有商品明细</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
