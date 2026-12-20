'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart, Truck, Store, Plus, Minus, X, Menu, ChevronRight, MapPin, Clock, Languages, Heart, PackageCheck } from 'lucide-react';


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
  image_url?: string | null;
};

const categories = [
  { value: "全部商品", zh: "全部商品", en: "All Products", ar: "جميع المنتجات" },
  { value: "水果蔬菜", zh: "水果蔬菜", en: "Fruits & Vegetables", ar: "الفواكه والخضروات" },
  { value: "乳制品", zh: "乳制品", en: "Dairy", ar: "منتجات الألبان" },
  { value: "粮油食品", zh: "粮油食品", en: "Food & Grains", ar: "الأغذية والحبوب" },
  { value: "零食饮料", zh: "零食饮料", en: "Snacks & Drinks", ar: "الوجبات الخفيفة والمشروبات" },
  { value: "日用品", zh: "日用品", en: "Daily Essentials", ar: "المستلزمات اليومية" }
];
const money = (n:number) => `${n.toFixed(2)} JOD`;

export default function Home() {
 
  const [category,setCategory] = useState('全部商品');
  const [lang, setLang] = useState<"zh" | "en" | "ar">("zh");
   useEffect(() => {
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}, [lang]);
  const [products, setProducts] = useState<Product[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  async function loadProducts() {
    try {
      const res = await fetch("/api/products");
      if (!res.ok) {
        throw new Error("获取商品失败");
      }
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  loadProducts();
}, []);
  const [search,setSearch] = useState('');
  const [cart,setCart] = useState<Record<number,number>>({});
  const [cartOpen,setCartOpen] = useState(false);
  const [checkout,setCheckout] = useState(false);
  const [method,setMethod] = useState<'delivery'|'pickup'>('delivery');
  const [notice,setNotice] = useState('');
  const [customer,setCustomer] = useState({name:'',phone:'',address:''});
  const filtered = useMemo(()=>products.filter(p=>(category==='全部商品'||p.category===category)&&(`${p.name} ${p.name_en} ${p.name_ar}`).toLowerCase().includes(search.toLowerCase())),[category,search]);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const subtotal = products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  const cartProducts = products.filter(p=>cart[p.id]);
  function add(id:number){setCart(v=>({...v,[id]:(v[id]||0)+1}));}
  function change(id:number,delta:number){setCart(v=>{const next={...v,[id]:Math.max(0,(v[id]||0)+delta)};if(!next[id])delete next[id];return next;});}
  function submitOrder(e:React.FormEvent){e.preventDefault();setNotice('这是网页展示版：订单提交功能将在连接数据库和后台后启用。');}
  return <main>
    <div className="topline">
  {lang === "zh"
    ? "欢迎来到喜乐点云上超市 · Amman, Jordan"
    : lang === "en"
    ? "Welcome to Joy Cloud Supermarket · Amman, Jordan"
    : "مرحباً بكم في سوبر ماركت جوي كلاود · عمّان، الأردن"}
  <span>
    {lang === "zh"
      ? "新鲜好物，轻松到家"
      : lang === "en"
      ? "Fresh products, delivered to your door"
      : "منتجات طازجة تصلك حتى باب المنزل"}
  </span>
</div>
    <header className="header">
     <a className="brand" href="#home">
  <div className="brandmark">喜</div>
  <div>
    <strong>
      {lang === "zh"
        ? "喜乐点"
        : lang === "en"
        ? "Joy Cloud"
        : "جوي كلاود"}
    </strong>
    <small>JOY CLOUD SUPERMARKET</small>
  </div>
</a>
     <div className="search">
  <Search size={18}/>
  <input
    value={search}
    onChange={e => setSearch(e.target.value)}
    placeholder={
      lang === "zh"
        ? "搜索商品..."
        : lang === "en"
        ? "Search products..."
        : "ابحث عن المنتجات..."
    }
  />
  <kbd>⌕</kbd>
</div>
      <div className="head-actions">
  <button
    className="lang"
    onClick={() =>
      setLang(v =>
        v === "zh" ? "en" : v === "en" ? "ar" : "zh"
      )
    }
  >
    <Languages size={17}/>
    {lang === "zh" ? "中文" : lang === "en" ? "English" : "العربية"}
  </button>

  <button
    className="cartbtn"
    onClick={() => setCartOpen(true)}
  >
    <ShoppingCart size={19}/>
    {lang === "zh"
      ? "购物车"
      : lang === "en"
      ? "Cart"
      : "السلة"}
    <b>{count}</b>
  </button>
</div>
      </header>
    <nav className="nav"><button className="navmenu"><Menu size={17}/> 商品分类</button><a href="#home">首页</a><a href="#products">全部商品</a><a href="#service">配送服务</a><a href="#service">关于我们</a><span>每日精选 · 新鲜直达</span></nav>
    <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><span/> JOYFUL SHOPPING, EVERY DAY</div><h1>新鲜生活<br/><em>从喜乐开始。</em></h1><p>精选每日新鲜食材与生活好物。轻松下单，送货到家，或到店自取。</p><div className="hero-buttons"><a href="#products" className="primary">立即选购 <ChevronRight size={17}/></a><button className="secondary" onClick={()=>{setMethod('pickup');setCartOpen(true)}}><Store size={17}/> 到店自取</button></div><div className="hero-points"><span><Truck size={16}/> 便捷配送</span><span><PackageCheck size={16}/> 精选好物</span><span><Heart size={16}/> 用心服务</span></div></div><div className="hero-art"><div className="sun"/><div className="produce">🥬</div><div className="produce p2">🍊</div><div className="produce p3">🥑</div><div className="produce p4">🍅</div><div className="hero-note"><b>FRESH PICKS</b><small>每天新鲜 · 用心挑选</small></div></div></section>
    <section className="service-strip" id="service"><div><Truck/><b>送货上门</b><small>下单后安排配送</small></div><div><Store/><b>到店自取</b><small>提前下单，方便取货</small></div><div><MapPin/><b>服务安曼</b><small>配送范围以实际确认为准</small></div><div><Clock/><b>轻松购物</b><small>随时浏览，方便下单</small></div></section>
    <section className="products-section" id="products"><div className="section-heading"><div><div className="eyebrow">SHOP BY CATEGORY</div><h2>
  {lang === "zh" ? "发现每日好物" : lang === "en" ? "Discover Our Products" : "اكتشف منتجاتنا"}
</h2><p>为每一个家庭，挑选新鲜与品质。</p></div><a href="#products" onClick={()=>setCategory('全部商品')}>浏览全部商品 <ChevronRight size={16}/></a></div>
      <div className="category-row">
  {categories.map((c, i) => (
    <button
      key={c.value}
      className={category === c.value ? "active" : ""}
      onClick={() => setCategory(c.value)}
    >
      <span>{['🛍️','🥬','🥛','🍚','🍪','🧼'][i]}</span>
      {lang === "zh" ? c.zh : lang === "en" ? c.en : c.ar}
    </button>
  ))}
</div>
  
{loading ? (
  <div className="empty">{lang === "zh"
  ? "正在加载商品，请稍候..."
  : lang === "en"
  ? "Loading products, please wait..."
  : "جارٍ تحميل المنتجات، يرجى الانتظار..."}</div>
) : (
  <>
    <div className="product-grid">
      {filtered.map(p => (
        <article className="product-card" key={p.id}>
          <div className="product-image">
            {p.image_url ? (
              <img
                src={p.image_url}
                alt={p.name}
                className="product-photo"
              />
            ) : (
              <span className="product-emoji">{p.emoji}</span>
            )}

            {p.tag && <label>{p.tag}</label>}

            <button className="heart" aria-label="收藏">
              <Heart size={17}/>
            </button>
          </div>

          <div className="product-info">
            <small>{p.category}</small>
          <h3>
  {lang === "zh"
    ? p.name
    : lang === "en"
    ? (p.name_en || p.name)
    : (p.name_ar || p.name)}
</h3>

<p>
  {lang === "zh"
    ? p.name_en
    : lang === "en"
    ? p.name
    : (p.name_en || p.name)} · {p.unit}
</p>

            <div className="product-bottom">
              <strong>{money(p.price)}</strong>
              <button
                onClick={() => add(p.id)}
                aria-label="加入购物车"
              >
                <Plus size={18}/>
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>

    {filtered.length === 0 && (
      <div className="empty">
        {lang === "zh"
  ? "没有找到相关商品，请尝试其他关键词。"
  : lang === "en"
  ? "No products found. Try another keyword."
  : "لم يتم العثور على منتجات. جرّب كلمة أخرى."}
      </div>
    )}
  </>
)}

    </section>
    <footer><div className="footer-brand"><div className="brandmark">喜</div><div><strong>喜乐点云上超市</strong><small>JOY CLOUD SUPERMARKET</small></div></div><p>新鲜好物 · 轻松购物 · 喜乐每一天</p><small>© 2026 JOY CLOUD SUPERMARKET · Amman, Jordan</small></footer>
    {cartOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="drawer"><div className="drawer-head"><div><h2>
  {lang === "zh" ? "我的购物车" : lang === "en" ? "My Cart" : "سلة التسوق"}
</h2><small>
  {count} {lang === "zh" ? "件商品" : lang === "en" ? "items" : "منتجات"}
</small></div><button onClick={()=>setCartOpen(false)}><X/></button></div>{cartProducts.length===0?<div className="empty cart-empty">🛒<p>
  {lang === "zh" ? "购物车还是空的" : lang === "en" ? "Your cart is empty" : "سلة التسوق فارغة"}
</p><button className="primary" onClick={()=>setCartOpen(false)}>
  {lang === "zh" ? "继续购物" : lang === "en" ? "Continue Shopping" : "مواصلة التسوق"}
</button></div>:<><div className="cart-list">{cartProducts.map(p=><div className="cart-item" key={p.id}><div className="mini-emoji">{p.emoji}</div><div className="cart-desc"><b>
  {lang === "zh"
    ? p.name
    : lang === "en"
    ? (p.name_en || p.name)
    : (p.name_ar || p.name)}
</b><small>{money(p.price)} / {p.unit}</small><strong>{money(p.price*cart[p.id])}</strong></div><div className="qty"><button onClick={()=>change(p.id,-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>change(p.id,1)}><Plus size={14}/></button></div></div>)}</div><div className="cart-total"><div><span>
  {lang === "zh" ? "商品小计" : lang === "en" ? "Subtotal" : "المجموع الفرعي"}
</span><b>{money(subtotal)}</b></div><small>
  {lang === "zh"
    ? "配送费用（如适用）将在确认订单时确定。"
    : lang === "en"
    ? "Delivery fees, if applicable, will be confirmed at checkout."
    : "سيتم تأكيد رسوم التوصيل، إن وجدت، عند إتمام الطلب."}
</small><button className="primary full" onClick={()=>setCheckout(true)}>
  {lang === "zh" ? "去结算" : lang === "en" ? "Checkout" : "إتمام الشراء"}
  <ChevronRight size={17}/>
</button></div></>}</aside></div>}
    {checkout&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckout(false)}}><div className="checkout-modal"><div className="drawer-head"><div><h2>
  {lang === "zh" ? "确认订单" : lang === "en" ? "Checkout" : "تأكيد الطلب"}
</h2><small>
  {lang === "zh"
    ? "填写联系方式和取货方式"
    : lang === "en"
    ? "Enter your contact details and fulfillment method"
    : "أدخل بيانات الاتصال وطريقة استلام الطلب"}
</small></div><button onClick={()=>setCheckout(false)}><X/></button></div><form onSubmit={submitOrder}><div className="method-choice"><button type="button" className={method==='delivery'?'chosen':''} onClick={()=>setMethod('delivery')}><Truck/>
{lang === "zh" ? "送货上门" : lang === "en" ? "Home Delivery" : "التوصيل إلى المنزل"}
</button><button type="button" className={method==='pickup'?'chosen':''} onClick={()=>setMethod('pickup')}><Store/>
{lang === "zh" ? "到店自取" : lang === "en" ? "Store Pickup" : "الاستلام من المتجر"}
</button></div><label>
  {lang === "zh" ? "顾客姓名" : lang === "en" ? "Customer Name" : "اسم العميل"}<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}placeholder={
  lang === "zh"
    ? "请输入姓名"
    : lang === "en"
    ? "Enter your name"
    : "أدخل اسمك"
}/></label><label>
  {lang === "zh" ? "约旦电话号码" : lang === "en" ? "Jordan Phone Number" : "رقم الهاتف الأردني"}<input required value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}placeholder={
  lang === "zh"
    ? "例如 +9627XXXXXXXX"
    : lang === "en"
    ? "Example: +9627XXXXXXXX"
    : "مثال: +9627XXXXXXXX"
}/></label>{method==='delivery'&&<label>
  {lang === "zh" ? "配送地址" : lang === "en" ? "Delivery Address" : "عنوان التوصيل"}<input required value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder={
  lang === "zh"
    ? "区域、街道、楼栋及门牌号"
    : lang === "en"
    ? "Area, street, building and apartment number"
    : "المنطقة والشارع والمبنى ورقم الشقة"
}/></label>}<div className="modal-total"><span>
  {lang === "zh" ? "商品小计" : lang === "en" ? "Subtotal" : "المجموع الفرعي"}
</span><b>{money(subtotal)}</b></div><button className="primary full" type="submit">
  {lang === "zh" ? "提交订单" : lang === "en" ? "Place Order" : "إرسال الطلب"}
</button>{notice&&<p className="notice">{notice}</p>}</form></div></div>}
    <button className="floating-cart" onClick={()=>setCartOpen(true)}><ShoppingCart/><span>
  {lang === "zh" ? "购物车" : lang === "en" ? "Cart" : "السلة"}
</span><b>{count}</b></button>
  </main>;
}
