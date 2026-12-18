
"use client";

import { useState } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "登录失败");
        return;
      }

      setMessage("登录成功，正在进入后台...");

      window.location.href = "/admin/dashboard";
    } catch {
      setMessage("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f5f5f5",
      fontFamily: "Arial"
    }}>
      <form onSubmit={login} style={{
        width: "320px",
        padding: "35px",
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 5px 25px #ddd"
      }}>
        <h2 style={{ textAlign: "center" }}>
          JOY CLOUD
        </h2>

        <p style={{ textAlign: "center", color: "#777" }}>
          超市管理后台
        </p>

        <input
          type="password"
          placeholder="请输入管理员密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "13px",
            boxSizing: "border-box",
            marginTop: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px"
          }}
        />

        <button type="submit" disabled={loading} style={{
          width: "100%",
          padding: "13px",
          marginTop: "18px",
          background: "#176b45",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}>
          {loading ? "登录中..." : "登录"}
        </button>

        <p style={{ textAlign: "center" }}>
          {message}
        </p>
      </form>
    </main>
  );
}
