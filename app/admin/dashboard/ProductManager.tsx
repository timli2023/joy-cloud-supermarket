
"use client";

import { useEffect, useRef, useState } from "react";

type Product = {
  id: number;
  name: string;
  name_en: string;
  name_ar: string;
  category: string;
  price: number;
  unit: string;
  emoji: string;
  tag?: string | null;
  stock_quantity: number;
  is_active: boolean;
image_url?: string | null;
};
 type Category = {
  id: number;
  value: string;
  name_zh: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
};
export default function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
const [newProduct, setNewProduct] = useState({
  name: "",
  name_en: "",
  name_ar: "",
  category: "",
  price: "0",
  unit: "个",
  emoji: "🛒",
  stock_quantity: "0"
});

const [adding, setAdding] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
 async function loadProducts() {
  try {
    const res = await fetch("/api/admin/products");
    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "读取商品失败");
      return;
    }

    setProducts(data);
  } catch {
    setMessage("网络错误，无法读取商品");
  } finally {
    setLoading(false);
  }
}
  async function uploadProductImage(
  productId: number,
  file: File
) {
  try {
    setUploadingId(productId);

    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch(
      "/api/admin/products/upload",
      {
        method: "POST",
        body: formData
      }
    );

    const uploadData = await uploadRes.json();

    if (!uploadRes.ok) {
      setMessage(uploadData.error || "图片上传失败");
      return;
    }

    const updateRes = await fetch(
      "/api/admin/products",
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: productId,
          image_url: uploadData.image_url
        })
      }
    );

    const updateData = await updateRes.json();

    if (!updateRes.ok) {
      setMessage(updateData.error || "保存图片地址失败");
      return;
    }

    setMessage("商品图片上传成功！");
    await loadProducts();
  } catch {
    setMessage("图片上传时发生网络错误");
  } finally {
    setUploadingId(null);
  }
}
async function addProduct() {
  if (!newProduct.name.trim() || !newProduct.category) {
    setMessage("请填写商品名称和分类");
    return;
  }

  setAdding(true);
  setMessage("");

  try {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...newProduct,
        price: Number(newProduct.price),
        stock_quantity: Number(newProduct.stock_quantity)
      })
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "新增商品失败");
      return;
    }

    setMessage("新商品添加成功！");

   setNewProduct({
  name: "",
  name_en: "",
  name_ar: "",
  category: "",
  price: "0",
  unit: "个",
  emoji: "🛒",
  stock_quantity: "0"
});
    await loadProducts();
  } catch {
    setMessage("网络错误，新增商品失败");
  } finally {
    setAdding(false);
  }
}
  useEffect(() => {
    loadProducts();
  }, []);
useEffect(() => {
  async function loadCategories() {
    try {
      const res = await fetch("/api/categories");

      if (!res.ok) {
        throw new Error("读取分类失败");
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch (error) {
      console.error("读取商品分类失败:", error);
      setMessage("读取商品分类失败");
    }
  }

  loadCategories();
}, []);
function updateProduct(
  id: number,
  field: "name" | "name_en" | "name_ar" | "category" | "price" | "stock_quantity",
  value: string
) {
  setProducts(current =>
    current.map(p =>
      p.id === id
        ? {
            ...p,
            [field]:
              field === "name" ||
              field === "name_en" ||
              field === "name_ar" ||
              field === "category"
                ? value
                : Number(value)
          }
        : p
    )
  );
}
  setProducts(current =>
    current.map(p =>
      p.id === id
        ? {
            ...p,
            [field]:
              field === "name" || field === "name_en" || field === "name_ar"
                ? value
                : Number(value)
          }
        : p
    )
  );
}

  async function saveProduct(product: Product) {
    setSavingId(product.id);
    setMessage("");

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
      body: JSON.stringify({
  id: product.id,
  name: product.name,
  name_en: product.name_en,
  name_ar: product.name_ar,
        category: product.category,
  price: product.price,
  stock_quantity: product.stock_quantity
})
});
const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "保存失败");
        return;
      }

      setMessage(`商品「${product.name}」保存成功！`);
      await loadProducts();
    } catch {
      setMessage("网络错误，保存失败");
    } finally {
      setSavingId(null);
    }
  }

  async function toggleProduct(product: Product) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: product.id,
        is_active: !product.is_active
      })
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "修改商品状态失败");
      return;
    }

    setMessage("商品状态修改成功！");
    await loadProducts();
  }

  if (loading) {
    return <p>正在加载商品...</p>;
  }

  return (
    <section style={{ marginTop: "25px" }}>
      <h2>商品管理</h2>

      <p>商品总数：{products.length}</p>

      {message && (
        <p style={{ padding: "10px", background: "#e8f5e9" }}>
          {message}
        </p>
      )}
      {uploadingId !== null && (
  <p style={{
    padding: "10px",
    background: "#fff3cd",
    color: "#856404"
  }}>
    正在上传商品图片，请稍候...
  </p>
)}
<div style={{
  background: "white",
  padding: "20px",
  marginBottom: "25px",
  borderRadius: "12px",
  border: "1px solid #ddd"
}}>
  <h3>➕ 新增商品</h3>

  <label>商品名称（中文）</label>
  <input
    style={inputStyle}
    value={newProduct.name}
    onChange={e => setNewProduct({
      ...newProduct,
      name: e.target.value
    })}
    placeholder="例如：新鲜牛奶"
  />

  <label>商品名称（英文）</label>
  <input
    style={inputStyle}
    value={newProduct.name_en}
    onChange={e => setNewProduct({
      ...newProduct,
      name_en: e.target.value
    })}
    placeholder="例如：Fresh Milk"
  />
<label>阿拉伯语商品名称</label>
<input
  type="text"
  value={product.name_ar || ""}
  onChange={e =>
    updateProduct(product.id, "name_ar", e.target.value)
  }
  style={inputStyle}
  dir="rtl"
  placeholder="مثال: حليب طازج"
/>

<label>商品分类</label>
<select
  value={product.category}
  onChange={e =>
    updateProduct(product.id, "category", e.target.value)
  }
  style={inputStyle}
>
  {product.category &&
    !categories.some(c => c.value === product.category) && (
      <option value={product.category}>
        {product.category}（当前分类）
      </option>
    )}

  {categories.map(c => (
    <option key={c.id} value={c.value}>
      {c.name_zh}
    </option>
  ))}
</select>

<label>价格（JOD）</label>
<input
  type="number"
  min="0"
  step="0.01"
  value={product.price}
  onChange={e =>
    updateProduct(product.id, "price", e.target.value)
  }
  style={inputStyle}
/>

<label>库存数量</label>
<input
  type="number"
  min="0"
  step="1"
  value={product.stock_quantity ?? 0}
  onChange={e =>
    updateProduct(product.id, "stock_quantity", e.target.value)
  }
  style={inputStyle}
/>
  value={newProduct.name_ar}
  onChange={e => setNewProduct({
    ...newProduct,
    name_ar: e.target.value
  })}
  placeholder="مثال: حليب طازج"
  dir="rtl"
/>
 <label>商品分类</label>
<select
  style={inputStyle}
  value={newProduct.category}
  onChange={e => setNewProduct({
    ...newProduct,
    category: e.target.value
  })}
>
  <option value="">请选择商品分类</option>
  {categories.map(c => (
    <option key={c.id} value={c.value}>
      {c.name_zh}
    </option>
  ))}
</select>

  <label>价格（JOD）</label>
  <input
    type="number"
    min="0"
    step="0.01"
    style={inputStyle}
    value={newProduct.price}
    onChange={e => setNewProduct({
      ...newProduct,
      price: e.target.value
    })}
  />

  <label>单位</label>
  <input
    style={inputStyle}
    value={newProduct.unit}
    onChange={e => setNewProduct({
      ...newProduct,
      unit: e.target.value
    })}
    placeholder="个、瓶、公斤"
  />

  <label>商品图标（Emoji）</label>
  <input
    style={inputStyle}
    value={newProduct.emoji}
    onChange={e => setNewProduct({
      ...newProduct,
      emoji: e.target.value
    })}
  />

  <label>库存数量</label>
  <input
    type="number"
    min="0"
    step="1"
    style={inputStyle}
    value={newProduct.stock_quantity}
    onChange={e => setNewProduct({
      ...newProduct,
      stock_quantity: e.target.value
    })}
  />

  <button
    onClick={addProduct}
    disabled={adding}
    style={buttonStyle}
  >
    {adding ? "添加中..." : "添加商品"}
  </button>
</div>
      {products.map(product => (
        <div
          key={product.id}
          style={{
            background: "white",
            padding: "18px",
            marginBottom: "15px",
            borderRadius: "12px",
            border: "1px solid #eee"
          }}
        >
         <h3>
  {product.emoji} 商品编号：{product.id}
</h3>

{product.image_url ? (
  <img
    src={product.image_url}
    alt={product.name}
    style={{
      width: "120px",
      height: "120px",
      objectFit: "contain",
background: "#f5f6f0",
      borderRadius: "10px",
      display: "block",
      marginBottom: "10px"
    }}
  />
) : (
  <p style={{ color: "#999" }}>暂未上传商品图片</p>
)}
          <label>商品分类</label>
<select
  value={product.category}
  onChange={e =>
    updateProduct(product.id, "category", e.target.value)
  }
  style={inputStyle}
>
  {product.category &&
    !categories.some(c => c.value === product.category) && (
      <option value={product.category}>
        {product.category}（当前分类）
      </option>
    )}

  {categories.map(c => (
    <option key={c.id} value={c.value}>
      {c.name_zh}
    </option>
  ))}
</select>

          <label>商品名称</label>
          <input
            value={product.name}
            onChange={e =>
              updateProduct(product.id, "name", e.target.value)
            }
            style={inputStyle}
          />
<label>商品名称（英文）</label>
<input
  value={product.name_en ?? ""}
  onChange={e =>
    updateProduct(product.id, "name_en", e.target.value)
  }
  style={inputStyle}
/>
          <label>商品名称（阿拉伯语）</label>
<input
  value={product.name_ar ?? ""}
  onChange={e =>
    updateProduct(product.id, "name_ar", e.target.value)
  }
  style={inputStyle}
  dir="rtl"
  placeholder="مثال: حليب طازج"
/>
          <label>价格（JOD）</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={product.price}
            onChange={e =>
              updateProduct(product.id, "price", e.target.value)
            }
            style={inputStyle}
          />

          <label>库存数量</label>
          <input
            type="number"
            min="0"
            step="1"
            value={product.stock_quantity ?? 0}
            onChange={e =>
              updateProduct(product.id, "stock_quantity", e.target.value)
            }
            style={inputStyle}
          />

          <p>
            状态：{product.is_active ? "已上架" : "已下架"}
          </p>

<input
  type="file"
  accept="image/jpeg,image/png,image/webp"
  style={{
    display: "block",
    marginTop: "10px",
    marginBottom: "10px"
  }}
  onChange={e => {
    const file = e.target.files?.[0];

    if (file) {
      setMessage("已经选择图片：" + file.name);
      uploadProductImage(product.id, file);
    }

    e.currentTarget.value = "";
  }}
/>

<button

            onClick={() => saveProduct(product)}
            disabled={savingId === product.id}
            style={buttonStyle}
          >
            {savingId === product.id ? "保存中..." : "保存修改"}
          </button>

          <button
            onClick={() => toggleProduct(product)}
            style={{
              ...buttonStyle,
              background: product.is_active ? "#b45309" : "#176b45",
              marginLeft: "10px"
            }}
          >
            {product.is_active ? "下架商品" : "重新上架"}
          </button>
        </div>
      ))}
    </section>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginTop: "6px",
  marginBottom: "14px",
  boxSizing: "border-box" as const,
  border: "1px solid #ddd",
  borderRadius: "6px"
};

const buttonStyle = {
  padding: "10px 16px",
  background: "#176b45",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};
