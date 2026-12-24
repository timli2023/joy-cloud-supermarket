'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Truck,
  Store,
  Plus,
  Minus,
  X,
  Menu,
  ChevronRight,
  MapPin,
  Clock,
  Languages,
  Heart,
  PackageCheck,
} from 'lucide-react';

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
type Category = {
  id: number;
  value: string;
  name_zh: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
};

type Language = 'zh' | 'en' | 'ar';
const money = (n: number) => `${n.toFixed(2)} JOD`;

const translations = {
  zh: {
    navCategories: '商品分类', home: '首页', allProducts: '全部商品', deliveryService: '配送服务', about: '关于我们',
    dailyPicks: '每日精选 · 新鲜直达', heroTitle: '新鲜生活', heroTitleEm: '从喜乐开始。',
    heroDescription: '精选每日新鲜食材与生活好物。轻松下单，送货到家，或到店自取。',
    shopNow: '立即选购', pickup: '到店自取', convenientDelivery: '便捷配送', selectedProducts: '精选好物', caringService: '用心服务',
    freshPicks: '每天新鲜 · 用心挑选', deliveryHome: '送货上门', deliveryDesc: '下单后安排配送', pickupDesc: '提前下单，方便取货', servingAmman: '服务安曼', serviceArea: '配送范围以实际确认为准', easyShopping: '轻松购物', browseAnytime: '随时浏览，方便下单',
    sectionTitle: '发现每日好物', sectionDescription: '为每一个家庭，挑选新鲜与品质。', browseAll: '浏览全部商品',
    loading: '正在加载商品，请稍候...', noProducts: '没有找到相关商品，请尝试其他关键词。', addToCart: '加入购物车', favorite: '收藏',
    cart: '购物车', myCart: '我的购物车', itemCount: '件商品', emptyCart: '购物车还是空的', continueShopping: '继续购物', subtotal: '商品小计',
    deliveryFeeNote: '配送费用（如适用）将在确认订单时确定。', checkout: '去结算', confirmOrder: '确认订单', contactAndMethod: '填写联系方式和取货方式',
    homeDelivery: '送货上门', storePickup: '到店自取', customerName: '顾客姓名', enterName: '请输入姓名', jordanPhone: '约旦电话号码',
    phoneExample: '例如 +9627XXXXXXXX', deliveryAddress: '配送地址', addressExample: '区域、街道、楼栋及门牌号', submitOrder: '提交订单',
    demoNotice: '这是网页展示版：订单提交功能将在连接数据库和后台后启用。', footerTagline: '新鲜好物 · 轻松购物 · 喜乐每一天',
    loadingError: '获取商品失败',
  },
  en: {
    navCategories: 'Categories', home: 'Home', allProducts: 'All Products', deliveryService: 'Delivery', about: 'About Us',
    dailyPicks: 'Daily Picks · Fresh to Your Door', heroTitle: 'Fresh Living', heroTitleEm: 'Starts with Joy.',
    heroDescription: 'Discover fresh daily produce and everyday essentials. Order easily for home delivery or store pickup.',
    shopNow: 'Shop Now', pickup: 'Store Pickup', convenientDelivery: 'Easy Delivery', selectedProducts: 'Selected Products', caringService: 'Made with Care',
    freshPicks: 'Fresh Every Day · Carefully Selected', deliveryHome: 'Home Delivery', deliveryDesc: 'Delivery arranged after ordering', pickupDesc: 'Order ahead for easy pickup', servingAmman: 'Serving Amman', serviceArea: 'Delivery area subject to confirmation', easyShopping: 'Easy Shopping', browseAnytime: 'Browse anytime and order with ease',
    sectionTitle: 'Discover Our Products', sectionDescription: 'Freshness and quality, selected for every family.', browseAll: 'Browse All Products',
    loading: 'Loading products, please wait...', noProducts: 'No products found. Try another keyword.', addToCart: 'Add to cart', favorite: 'Add to favorites',
    cart: 'Cart', myCart: 'My Cart', itemCount: 'items', emptyCart: 'Your cart is empty', continueShopping: 'Continue Shopping', subtotal: 'Subtotal',
    deliveryFeeNote: 'Delivery fees, if applicable, will be confirmed at checkout.', checkout: 'Checkout', confirmOrder: 'Confirm Order', contactAndMethod: 'Enter your contact details and fulfillment method',
    homeDelivery: 'Home Delivery', storePickup: 'Store Pickup', customerName: 'Customer Name', enterName: 'Enter your name', jordanPhone: 'Jordan Phone Number',
    phoneExample: 'Example: +9627XXXXXXXX', deliveryAddress: 'Delivery Address', addressExample: 'Area, street, building and apartment number', submitOrder: 'Place Order',
    demoNotice: 'Demo version: order submission will be enabled after the database and admin system are connected.', footerTagline: 'Fresh Products · Easy Shopping · Joy Every Day',
    loadingError: 'Failed to load products',
  },
  ar: {
    navCategories: 'الفئات', home: 'الرئيسية', allProducts: 'جميع المنتجات', deliveryService: 'خدمة التوصيل', about: 'من نحن',
    dailyPicks: 'اختيارات يومية · طازجة حتى بابك', heroTitle: 'حياة منعشة', heroTitleEm: 'تبدأ مع جوي.',
    heroDescription: 'اكتشف المنتجات الطازجة والاحتياجات اليومية. اطلب بسهولة مع التوصيل إلى المنزل أو الاستلام من المتجر.',
    shopNow: 'تسوق الآن', pickup: 'الاستلام من المتجر', convenientDelivery: 'توصيل مريح', selectedProducts: 'منتجات مختارة', caringService: 'خدمة باهتمام',
    freshPicks: 'طازج كل يوم · مختار بعناية', deliveryHome: 'التوصيل إلى المنزل', deliveryDesc: 'ترتيب التوصيل بعد الطلب', pickupDesc: 'اطلب مسبقاً لاستلام أسهل', servingAmman: 'نخدم عمّان', serviceArea: 'يتم تأكيد نطاق التوصيل حسب المنطقة', easyShopping: 'تسوق بسهولة', browseAnytime: 'تصفح في أي وقت واطلب بسهولة',
    sectionTitle: 'اكتشف منتجاتنا', sectionDescription: 'نختار الجودة والمنتجات الطازجة لكل عائلة.', browseAll: 'تصفح جميع المنتجات',
    loading: 'جارٍ تحميل المنتجات، يرجى الانتظار...', noProducts: 'لم يتم العثور على منتجات. جرّب كلمة أخرى.', addToCart: 'أضف إلى السلة', favorite: 'أضف إلى المفضلة',
    cart: 'السلة', myCart: 'سلة التسوق', itemCount: 'منتجات', emptyCart: 'سلة التسوق فارغة', continueShopping: 'مواصلة التسوق', subtotal: 'المجموع الفرعي',
    deliveryFeeNote: 'سيتم تأكيد رسوم التوصيل، إن وجدت، عند إتمام الطلب.', checkout: 'إتمام الشراء', confirmOrder: 'تأكيد الطلب', contactAndMethod: 'أدخل بيانات الاتصال وطريقة استلام الطلب',
    homeDelivery: 'التوصيل إلى المنزل', storePickup: 'الاستلام من المتجر', customerName: 'اسم العميل', enterName: 'أدخل اسمك', jordanPhone: 'رقم الهاتف الأردني',
    phoneExample: 'مثال: +9627XXXXXXXX', deliveryAddress: 'عنوان التوصيل', addressExample: 'المنطقة والشارع والمبنى ورقم الشقة', submitOrder: 'إرسال الطلب',
    demoNotice: 'هذه نسخة تجريبية للعرض: سيتم تفعيل إرسال الطلبات بعد ربط قاعدة البيانات ولوحة الإدارة.', footerTagline: 'منتجات طازجة · تسوق سهل · فرح كل يوم',
    loadingError: 'تعذر تحميل المنتجات',
  },
};

export default function Home() {
  const [category, setCategory] = useState('全部商品');
  const [lang, setLang] = useState<Language>('zh');
  const [products, setProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [method, setMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [notice, setNotice] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });

  const t = translations[lang];
  const categories = [
  {
    value: '全部商品',
    zh: '全部商品',
    en: 'All Products',
    ar: 'جميع المنتجات',
  },
  ...dbCategories.map((c) => ({
    value: c.value,
    zh: c.name_zh,
    en: c.name_en,
    ar: c.name_ar,
  })),
];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('Failed to load products');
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
useEffect(() => {
  async function loadCategories() {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Failed to load categories');

      const data = await res.json();
      if (Array.isArray(data)) {
        setDbCategories(data);
      }
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  }

  loadCategories();
}, []);
  const filtered = useMemo(
    () => products.filter((p) =>
      (category === '全部商品' || p.category === category) &&
      `${p.name} ${p.name_en} ${p.name_ar}`.toLowerCase().includes(search.toLowerCase())
    ),
    [products, category, search]
  );

  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0);
  const cartProducts = products.filter((p) => cart[p.id]);

async function submitOrder(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setNotice("");

  if (!customer.name.trim() || !customer.phone.trim()) {
    setNotice("请填写姓名和电话号码");
    return;
  }

  if (method === "delivery" && !customer.address.trim()) {
    setNotice("请填写配送地址");
    return;
  }

  if (cartProducts.length === 0) {
    setNotice("购物车是空的");
    return;
  }

  try {
    const items = cartProducts.map((p) => ({
      product_id: p.id,
      quantity: cart[p.id],
    }));

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: customer.name,
        phone: customer.phone,
        fulfillment_method: method,
        delivery_address: customer.address,
        items,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "订单提交失败");
    }

    setNotice(
      `订单提交成功！订单编号：${data.order.order_no}`
    );

    setCart({});
    setCustomer({
      name: "",
      phone: "",
      address: "",
    });

  } catch (error) {
    console.error("提交订单失败:", error);
    setNotice(
      error instanceof Error
        ? error.message
        : "网络错误，请稍后重试"
    );
  }
}

  function add(id: number) {
    setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
  }

  function change(id: number, delta: number) {
    setCart((current) => {
      const next = { ...current, [id]: Math.max(0, (current[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  function submitOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(t.demoNotice);
  }

 function getProductName(product: Product) {
  const zh = product.name?.trim();
  const en = product.name_en?.trim();
  const ar = product.name_ar?.trim();

  if (lang === 'zh') return zh || en || ar || '未命名商品';
  if (lang === 'en') return en || zh || ar || 'Unnamed product';
  return ar || zh || en || 'منتج بدون اسم';
}
function getCategoryName(value: string) {
  if (value === '全部商品') {
    return t.allProducts;
  }

  const item = dbCategories.find((c) => c.value === value);

  if (!item) return value;

  if (lang === 'zh') return item.name_zh;
  if (lang === 'en') return item.name_en;

  return item.name_ar;
}
  return (
    <main>
      <div className="topline">
        {lang === 'zh'
          ? '欢迎来到喜乐点云上超市 · Amman, Jordan'
          : lang === 'en'
            ? 'Welcome to Joy Cloud Supermarket · Amman, Jordan'
            : 'مرحباً بكم في سوبر ماركت جوي كلاود · عمّان، الأردن'}
        <span>
          {lang === 'zh'
            ? '新鲜好物，轻松到家'
            : lang === 'en'
              ? 'Fresh products, delivered to your door'
              : 'منتجات طازجة تصلك حتى باب المنزل'}
        </span>
      </div>

      <header className="header">
        <a className="brand" href="#home">
          <div className="brandmark">喜</div>
          <div>
            <strong>{lang === 'zh' ? '喜乐点' : lang === 'en' ? 'Joy Cloud' : 'جوي كلاود'}</strong>
            <small>JOY CLOUD SUPERMARKET</small>
          </div>
        </a>

        <div className="search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'zh' ? '搜索商品...' : lang === 'en' ? 'Search products...' : 'ابحث عن المنتجات...'}
          />
          <kbd>⌕</kbd>
        </div>

        <div className="head-actions">
          <button className="lang" onClick={() => setLang((v) => v === 'zh' ? 'en' : v === 'en' ? 'ar' : 'zh')}>
            <Languages size={17} />
            {lang === 'zh' ? '中文' : lang === 'en' ? 'English' : 'العربية'}
          </button>
          <button className="cartbtn" onClick={() => setCartOpen(true)}>
            <ShoppingCart size={19} />
            {t.cart}
            <b>{count}</b>
          </button>
        </div>
      </header>

      <nav className="nav">
        <button className="navmenu"><Menu size={17} /> {t.navCategories}</button>
        <a href="#home">{t.home}</a>
        <a href="#products">{t.allProducts}</a>
        <a href="#service">{t.deliveryService}</a>
        <a href="#service">{t.about}</a>
        <span>{t.dailyPicks}</span>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span /> JOYFUL SHOPPING, EVERY DAY</div>
          <h1>{t.heroTitle}<br /><em>{t.heroTitleEm}</em></h1>
          <p>{t.heroDescription}</p>
          <div className="hero-buttons">
            <a href="#products" className="primary">{t.shopNow} <ChevronRight size={17} /></a>
            <button className="secondary" onClick={() => { setMethod('pickup'); setCartOpen(true); }}>
              <Store size={17} /> {t.pickup}
            </button>
          </div>
          <div className="hero-points">
            <span><Truck size={16} /> {t.convenientDelivery}</span>
            <span><PackageCheck size={16} /> {t.selectedProducts}</span>
            <span><Heart size={16} /> {t.caringService}</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="sun" />
          <div className="produce">🥬</div>
          <div className="produce p2">🍊</div>
          <div className="produce p3">🥑</div>
          <div className="produce p4">🍅</div>
          <div className="hero-note"><b>FRESH PICKS</b><small>{t.freshPicks}</small></div>
        </div>
      </section>

      <section className="service-strip" id="service">
        <div><Truck /><b>{t.deliveryHome}</b><small>{t.deliveryDesc}</small></div>
        <div><Store /><b>{t.storePickup}</b><small>{t.pickupDesc}</small></div>
        <div><MapPin /><b>{t.servingAmman}</b><small>{t.serviceArea}</small></div>
        <div><Clock /><b>{t.easyShopping}</b><small>{t.browseAnytime}</small></div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <div className="eyebrow">SHOP BY CATEGORY</div>
            <h2>{t.sectionTitle}</h2>
            <p>{t.sectionDescription}</p>
          </div>
          <a href="#products" onClick={() => setCategory('全部商品')}>
            {t.browseAll} <ChevronRight size={16} />
          </a>
        </div>

        <div className="category-row">
          {categories.map((c, i) => (
            <button key={c.value} className={category === c.value ? 'active' : ''} onClick={() => setCategory(c.value)}>
              <span>{['🛍️', '🥬', '🥛', '🍚', '🍪', '🧼'][i] || '📦'}</span>
              {c[lang]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty">{t.loading}</div>
        ) : (
          <>
            <div className="product-grid">
              {filtered.map((p) => (
                <article className="product-card" key={p.id}>
                  <div className="product-image">
                    {p.image_url ? (
                      <img src={p.image_url} alt={getProductName(p)} className="product-photo" />
                    ) : (
                      <span className="product-emoji">{p.emoji}</span>
                    )}
                    {p.tag && <label>{p.tag}</label>}
                    <button className="heart" aria-label={t.favorite}>
                      <Heart size={17} />
                    </button>
                  </div>
                  <div className="product-info">
                    <small>{getCategoryName(p.category)}</small>
                    <h3>{getProductName(p)}</h3>
                    <p>
                      {lang === 'zh' ? (p.name_en || p.name) : lang === 'en' ? p.name : (p.name_ar || p.name)} · {p.unit}
                    </p>
                    <div className="product-bottom">
                      <strong>{money(p.price)}</strong>
                      <button onClick={() => add(p.id)} aria-label={t.addToCart}>
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {filtered.length === 0 && <div className="empty">{t.noProducts}</div>}
          </>
        )}
      </section>

      <footer>
        <div className="footer-brand">
          <div className="brandmark">喜</div>
          <div><strong>{lang === 'zh' ? '喜乐点云上超市' : lang === 'en' ? 'Joy Cloud Supermarket' : 'سوبر ماركت جوي كلاود'}</strong><small>JOY CLOUD SUPERMARKET</small></div>
        </div>
        <p>{t.footerTagline}</p>
        <small>© 2026 JOY CLOUD SUPERMARKET · Amman, Jordan</small>
      </footer>

      {cartOpen && (
        <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}>
          <aside className="drawer">
            <div className="drawer-head">
              <div><h2>{t.myCart}</h2><small>{count} {t.itemCount}</small></div>
              <button onClick={() => setCartOpen(false)} aria-label={lang === 'zh' ? '关闭' : lang === 'en' ? 'Close' : 'إغلاق'}><X /></button>
            </div>
            {cartProducts.length === 0 ? (
              <div className="empty cart-empty">
                🛒
                <p>{t.emptyCart}</p>
                <button className="primary" onClick={() => setCartOpen(false)}>{t.continueShopping}</button>
              </div>
            ) : (
              <>
                <div className="cart-list">
                  {cartProducts.map((p) => (
                    <div className="cart-item" key={p.id}>
                      <div className="mini-emoji">{p.emoji}</div>
                      <div className="cart-desc">
                        <b>{getProductName(p)}</b>
                        <small>{money(p.price)} / {p.unit}</small>
                        <strong>{money(p.price * cart[p.id])}</strong>
                      </div>
                      <div className="qty">
                        <button onClick={() => change(p.id, -1)} aria-label={lang === 'zh' ? '减少数量' : lang === 'en' ? 'Decrease quantity' : 'تقليل الكمية'}><Minus size={14} /></button>
                        <b>{cart[p.id]}</b>
                        <button onClick={() => change(p.id, 1)} aria-label={lang === 'zh' ? '增加数量' : lang === 'en' ? 'Increase quantity' : 'زيادة الكمية'}><Plus size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <div><span>{t.subtotal}</span><b>{money(subtotal)}</b></div>
                  <small>{t.deliveryFeeNote}</small>
                  <button className="primary full" onClick={() => setCheckout(true)}>{t.checkout} <ChevronRight size={17} /></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkout && (
        <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCheckout(false); }}>
          <div className="checkout-modal">
            <div className="drawer-head">
              <div><h2>{t.confirmOrder}</h2><small>{t.contactAndMethod}</small></div>
              <button onClick={() => setCheckout(false)} aria-label={lang === 'zh' ? '关闭' : lang === 'en' ? 'Close' : 'إغلاق'}><X /></button>
            </div>
            <form onSubmit={submitOrder}>
              <div className="method-choice">
                <button type="button" className={method === 'delivery' ? 'chosen' : ''} onClick={() => setMethod('delivery')}><Truck />{t.homeDelivery}</button>
                <button type="button" className={method === 'pickup' ? 'chosen' : ''} onClick={() => setMethod('pickup')}><Store />{t.storePickup}</button>
              </div>
              <label>
                {t.customerName}
                <input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder={t.enterName} />
              </label>
              <label>
                {t.jordanPhone}
                <input required value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder={t.phoneExample} />
              </label>
              {method === 'delivery' && (
                <label>
                  {t.deliveryAddress}
                  <input required value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder={t.addressExample} />
                </label>
              )}
              <div className="modal-total"><span>{t.subtotal}</span><b>{money(subtotal)}</b></div>
              <button className="primary full" type="submit">{t.submitOrder}</button>
              {notice && <p className="notice">{notice}</p>}
            </form>
          </div>
        </div>
      )}

      <button className="floating-cart" onClick={() => setCartOpen(true)}>
        <ShoppingCart /><span>{t.cart}</span><b>{count}</b>
      </button>
    </main>
  );
}
