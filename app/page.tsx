'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart, Truck, Store, Plus, Minus, X, Menu, ChevronRight, MapPin, Clock, Languages, Heart, PackageCheck } from 'lucide-react';

type Product = {
  id: number;
  name: string;
  name_en: string;
  category: string;
  price: number;
  unit: string;
  emoji: string;
  tag?: string | null;
};
  {id:1,name:'新鲜香蕉',en:'Fresh Bananas',category:'水果蔬菜',price:1.25,unit:'每公斤',emoji:'🍌',tag:'热销'},
  {id:2,name:'红苹果',en:'Red Apples',category:'水果蔬菜',price:1.80,unit:'每公斤',emoji:'🍎'},
  {id:3,name:'新鲜番茄',en:'Fresh Tomatoes',category:'水果蔬菜',price:0.75,unit:'每公斤',emoji:'🍅'},
  {id:4,name:'黄瓜',en:'Cucumbers',category:'水果蔬菜',price:0.60,unit:'每公斤',emoji:'🥒'},
  {id:5,name:'全脂牛奶',en:'Full Fat Milk',category:'乳制品',price:1.10,unit:'1升',emoji:'🥛',tag:'精选'},
  {id:6,name:'原味酸奶',en:'Plain Yogurt',category:'乳制品',price:0.85,unit:'500克',emoji:'🥣'},
  {id:7,name:'鸡蛋',en:'Fresh Eggs',category:'乳制品',price:2.20,unit:'托/30个',emoji:'🥚'},
  {id:8,name:'巴斯马蒂大米',en:'Basmati Rice',category:'粮油食品',price:4.50,unit:'5公斤',emoji:'🍚'},
  {id:9,name:'橄榄油',en:'Olive Oil',category:'粮油食品',price:6.90,unit:'1升',emoji:'🫒'},
  {id:10,name:'意大利面',en:'Pasta',category:'粮油食品',price:0.95,unit:'500克',emoji:'🍝'},
  {id:11,name:'薯片',en:'Potato Chips',category:'零食饮料',price:0.65,unit:'包',emoji:'🍟'},
  {id:12,name:'橙汁',en:'Orange Juice',category:'零食饮料',price:1.50,unit:'1升',emoji:'🧃'},
  {id:13,name:'洗衣液',en:'Laundry Detergent',category:'日用品',price:3.75,unit:'瓶',emoji:'🧴'},
  {id:14,name:'纸巾',en:'Tissues',category:'日用品',price:1.20,unit:'包',emoji:'🧻'},
];
const categories = ['全部商品','水果蔬菜','乳制品','粮油食品','零食饮料','日用品'];
const money = (n:number) => `${n.toFixed(2)} JOD`;

export default function Home() {
  const [category,setCategory] = useState('全部商品');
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
  const [lang,setLang] = useState('中文');
  const [notice,setNotice] = useState('');
  const [customer,setCustomer] = useState({name:'',phone:'',address:''});
  const filtered = useMemo(()=>products.filter(p=>(category==='全部商品'||p.category===category)&&(`${p.name} ${{p.name_en}}`).toLowerCase().includes(search.toLowerCase())),[category,search]);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const subtotal = products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  const cartProducts = products.filter(p=>cart[p.id]);
  function add(id:number){setCart(v=>({...v,[id]:(v[id]||0)+1}));}
  function change(id:number,delta:number){setCart(v=>{const next={...v,[id]:Math.max(0,(v[id]||0)+delta)};if(!next[id])delete next[id];return next;});}
  function submitOrder(e:React.FormEvent){e.preventDefault();setNotice('这是网页展示版：订单提交功能将在连接数据库和后台后启用。');}
  return <main>
    <div className="topline">欢迎来到喜乐点云上超市 · Amman, Jordan <span>新鲜好物，轻松到家</span></div>
    <header className="header">
      <a className="brand" href="#home"><div className="brandmark">喜</div><div><strong>喜乐点</strong><small>JOY CLOUD SUPERMARKET</small></div></a>
      <div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜索商品 / Search products..."/><kbd>⌕</kbd></div>
      <div className="head-actions"><button className="lang" onClick={()=>setLang(v=>v==='中文'?'English':v==='English'?'العربية':'中文')}><Languages size={17}/>{lang}</button><button className="cartbtn" onClick={()=>setCartOpen(true)}><ShoppingCart size={19}/>购物车 <b>{count}</b></button></div>
    </header>
    <nav className="nav"><button className="navmenu"><Menu size={17}/> 商品分类</button><a href="#home">首页</a><a href="#products">全部商品</a><a href="#service">配送服务</a><a href="#service">关于我们</a><span>每日精选 · 新鲜直达</span></nav>
    <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><span/> JOYFUL SHOPPING, EVERY DAY</div><h1>新鲜生活<br/><em>从喜乐开始。</em></h1><p>精选每日新鲜食材与生活好物。轻松下单，送货到家，或到店自取。</p><div className="hero-buttons"><a href="#products" className="primary">立即选购 <ChevronRight size={17}/></a><button className="secondary" onClick={()=>{setMethod('pickup');setCartOpen(true)}}><Store size={17}/> 到店自取</button></div><div className="hero-points"><span><Truck size={16}/> 便捷配送</span><span><PackageCheck size={16}/> 精选好物</span><span><Heart size={16}/> 用心服务</span></div></div><div className="hero-art"><div className="sun"/><div className="produce">🥬</div><div className="produce p2">🍊</div><div className="produce p3">🥑</div><div className="produce p4">🍅</div><div className="hero-note"><b>FRESH PICKS</b><small>每天新鲜 · 用心挑选</small></div></div></section>
    <section className="service-strip" id="service"><div><Truck/><b>送货上门</b><small>下单后安排配送</small></div><div><Store/><b>到店自取</b><small>提前下单，方便取货</small></div><div><MapPin/><b>服务安曼</b><small>配送范围以实际确认为准</small></div><div><Clock/><b>轻松购物</b><small>随时浏览，方便下单</small></div></section>
    <section className="products-section" id="products"><div className="section-heading"><div><div className="eyebrow">SHOP BY CATEGORY</div><h2>发现每日好物</h2><p>为每一个家庭，挑选新鲜与品质。</p></div><a href="#products" onClick={()=>setCategory('全部商品')}>浏览全部商品 <ChevronRight size={16}/></a></div>
      <div className="category-row">{categories.map((c,i)=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}><span>{['🛍️','🥬','🥛','🍚','🍪','🧼'][i]}</span>{c}</button>)}</div>
     {loading ? (
  <div className="empty">正在加载商品，请稍候...</div>
) : ( <div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-image"><span className="product-emoji">{p.emoji}</span>{p.tag&&<label>{p.tag}</label>}<button className="heart" aria-label="收藏"><Heart size={17}/></button></div><div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><p>{p.en} · {p.unit}</p><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={()=>add(p.id)} aria-label="加入购物车"><Plus size={18}/></button></div></div></article>)}</div>
      {filtered.length===0&&</div>
{!loading && filtered.length===0&&<div className="empty">没有找到相关商品，请尝试其他关键词。</div>}
)}
    </section>
    <footer><div className="footer-brand"><div className="brandmark">喜</div><div><strong>喜乐点云上超市</strong><small>JOY CLOUD SUPERMARKET</small></div></div><p>新鲜好物 · 轻松购物 · 喜乐每一天</p><small>© 2026 JOY CLOUD SUPERMARKET · Amman, Jordan</small></footer>
    {cartOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="drawer"><div className="drawer-head"><div><h2>我的购物车</h2><small>{count} 件商品</small></div><button onClick={()=>setCartOpen(false)}><X/></button></div>{cartProducts.length===0?<div className="empty cart-empty">🛒<p>购物车还是空的</p><button className="primary" onClick={()=>setCartOpen(false)}>继续购物</button></div>:<><div className="cart-list">{cartProducts.map(p=><div className="cart-item" key={p.id}><div className="mini-emoji">{p.emoji}</div><div className="cart-desc"><b>{p.name}</b><small>{money(p.price)} / {p.unit}</small><strong>{money(p.price*cart[p.id])}</strong></div><div className="qty"><button onClick={()=>change(p.id,-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>change(p.id,1)}><Plus size={14}/></button></div></div>)}</div><div className="cart-total"><div><span>商品小计</span><b>{money(subtotal)}</b></div><small>配送费用（如适用）将在确认订单时确定。</small><button className="primary full" onClick={()=>setCheckout(true)}>去结算 <ChevronRight size={17}/></button></div></>}</aside></div>}
    {checkout&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckout(false)}}><div className="checkout-modal"><div className="drawer-head"><div><h2>确认订单</h2><small>填写联系方式和取货方式</small></div><button onClick={()=>setCheckout(false)}><X/></button></div><form onSubmit={submitOrder}><div className="method-choice"><button type="button" className={method==='delivery'?'chosen':''} onClick={()=>setMethod('delivery')}><Truck/>送货上门</button><button type="button" className={method==='pickup'?'chosen':''} onClick={()=>setMethod('pickup')}><Store/>到店自取</button></div><label>顾客姓名<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="请输入姓名"/></label><label>约旦电话号码<input required value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="例如 +9627XXXXXXXX"/></label>{method==='delivery'&&<label>配送地址<input required value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder="区域、街道、楼栋及门牌号"/></label>}<div className="modal-total"><span>商品小计</span><b>{money(subtotal)}</b></div><button className="primary full" type="submit">提交订单</button>{notice&&<p className="notice">{notice}</p>}</form></div></div>}
    <button className="floating-cart" onClick={()=>setCartOpen(true)}><ShoppingCart/><span>购物车</span><b>{count}</b></button>
  </main>;
}
