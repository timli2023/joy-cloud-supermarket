
"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  value: string;
  name_zh: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
  is_active: boolean;
};

const emptyForm = {
  value: "",
  name_zh: "",
  name_en: "",
  name_ar: "",
};

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCategories() {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "读取分类失败");
        return;
      }

      setCategories(data);
    } catch {
      setMessage("网络错误，无法读取分类");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((old) => ({ ...old, [field]: value }));
  }

  async function saveCategory() {
    if (!form.value.trim() || !form.name_zh.trim() ||
        !form.name_en.trim() || !form.name_ar.trim()) {
      setMessage("请填写分类值和三种语言名称");
      return;
    }

    const url = "/api/admin/categories";
    const method = editingId === null ? "POST" : "PATCH";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId === null
            ? form
            : { ...form, id: editingId }
        ),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "保存失败");
        return;
      }

      setMessage("分类保存成功");
      setForm(emptyForm);
      setEditingId(null);
      await loadCategories();
    } catch {
      setMessage("网络错误，保存失败");
    }
  }

  function editCategory(category: Category) {
    setEditingId(category.id);
    setForm({
      value: category.value,
      name_zh: category.name_zh,
      name_en: category.name_en,
      name_ar: category.name_ar,
    });
    setMessage("");
  }

  async function deleteCategory(id: number) {
    if (!window.confirm("确定删除这个分类吗？")) return;

    try {
      const res = await fetch("/api/admin/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "删除失败");
        return;
      }

      setMessage("分类已删除");
      await loadCategories();
    } catch {
      setMessage("网络错误，删除失败");
    }
  }

  async function moveCategory(index: number, direction: number) {
    const next = [...categories];
    const target = index + direction;

    if (target < 0 || target >= next.length) return;

    [next[index], next[target]] = [next[target], next[index]];

    const ordered = next.map((item, i) => ({
      id: item.id,
      sort_order: i + 1,
    }));

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: ordered }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "排序失败");
        return;
      }

      setCategories(
        next.map((item, i) => ({ ...item, sort_order: i + 1 }))
      );
      setMessage("分类顺序已更新");
    } catch {
      setMessage("网络错误，排序失败");
    }
  }

  return (
    <section style={{
      background: "white",
      padding: "25px",
      borderRadius: "12px",
      marginTop: "25px"
    }}>
      <h2>产品分类管理</h2>

      {message && (
        <p style={{
          padding: "10px",
          background: "#e8f5e9",
          borderRadius: "6px"
        }}>
          {message}
        </p>
      )}

      <h3>{editingId === null ? "新增分类" : "编辑分类"}</h3>

      {(
        [
          ["value", "分类标识（中文）"],
          ["name_zh", "中文名称"],
          ["name_en", "英文名称"],
          ["name_ar", "阿拉伯文名称"],
        ] as const
      ).map(([field, label]) => (
        <div key={field} style={{ marginBottom: "12px" }}>
          <label>{label}</label>
          <input
            value={form[field]}
            onChange={(e) => updateField(field, e.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              marginTop: "5px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              boxSizing: "border-box"
            }}
          />
        </div>
      ))}

      <button onClick={saveCategory} style={{
        padding: "10px 20px",
        background: "#198754",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer"
      }}>
        {editingId === null ? "新增分类" : "保存修改"}
      </button>

      {editingId !== null && (
        <button
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
          }}
          style={{ marginLeft: "10px", padding: "10px" }}
        >
          取消编辑
        </button>
      )}

      <hr style={{ margin: "25px 0" }} />

      <h3>现有分类</h3>

      {loading ? (
        <p>正在加载分类...</p>
      ) : categories.length === 0 ? (
        <p>暂无分类</p>
      ) : (
        categories.map((item, index) => (
          <div key={item.id} style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "14px",
            marginBottom: "12px"
          }}>
            <strong>{item.name_zh}</strong>
            <p>{item.name_en}</p>
            <p dir="rtl">{item.name_ar}</p>
            <small>分类值：{item.value}</small>

            <div style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              marginTop: "12px"
            }}>
              <button onClick={() => moveCategory(index, -1)}>
                ↑ 上移
              </button>
              <button onClick={() => moveCategory(index, 1)}>
                ↓ 下移
              </button>
              <button onClick={() => editCategory(item)}>
                编辑
              </button>
              <button
                onClick={() => deleteCategory(item.id)}
                style={{ color: "red" }}
              >
                删除
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
