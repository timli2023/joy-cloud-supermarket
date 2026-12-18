"use client";

import { useState } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function login(e: React.FormEvent) {
    e.preventDefault();

    if (password === "123456") {
      setMessage("登录成功！");
    } else {
      setMessage("密码错误，请重新输入。");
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
          style={{
            width: "100%",
            padding: "13px",
            boxSizing: "border-box",
            marginTop: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px"
          }}
        />

        <button type="submit" style={{
          width: "100%",
          padding: "13px",
          marginTop: "18px",
          background: "#176b45",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}>
          登录
        </button>

        <p style={{ textAlign: "center" }}>
          {message}
        </p>
      </form>
    </main>
  );
}
