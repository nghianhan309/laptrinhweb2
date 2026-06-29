import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, Package, Users, LayoutDashboard, Search, Plus, 
  ArrowRight, ShieldCheck, Truck, Headphones, ChevronRight, Briefcase,
  Star, Zap, Globe, Cpu, Edit2, Trash2, Eye, X
} from 'lucide-react';
import './App.css';
import api from './api';

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <Link to="/" className="logo">
          <div className="logo-dot"></div>
          RAIN<span>FOREST</span>
        </Link>
        
        <div className="navbar-search">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Tìm kiếm siêu phẩm công nghệ..." />
        </div>

        <div className="nav-menu">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Trang chủ</Link>
          <Link to="/catalog" className={`nav-link ${location.pathname === '/catalog' ? 'active' : ''}`}>Cửa hàng</Link>
          <Link to="/cart" className="cart-trigger">
            <ShoppingCart size={22} />
            <span className="cart-badge">0</span>
          </Link>
          <Link to="/admin" className="nav-link">
            <LayoutDashboard size={22} />
          </Link>
          <Link to="/login" className="premium-btn">Khám phá ngay</Link>
        </div>
      </div>
    </nav>
  );
};

const ProductCard = ({ product, index }) => (
  <div className="bento-card" style={{ animationDelay: `${index * 0.1}s` }}>
    <div className="bento-badge">Limited Edition</div>
    <div className="bento-img">
      <Cpu size={120} strokeWidth={0.5} color="rgba(255,255,255,0.05)" />
      <div className="img-glow"></div>
    </div>
    <div className="bento-info">
      <span className="bento-cat">{product.category || 'High-Tech Luxury'}</span>
      <h3>{product.productName || 'RainForest Elite Series'}</h3>
      <p style={{ color: 'var(--text-dim)', fontSize: '14px', marginBottom: '20px' }}>
        Thiết kế tinh xảo, hiệu năng vượt trội từ tương lai.
      </p>
      <div className="bento-footer">
        <div className="price-tag">
          <span style={{ fontSize: '12px', color: 'var(--text-dim)', display: 'block' }}>Giá từ</span>
          <span className="bento-price">{product.price ? `${product.price.toLocaleString()}đ` : '29.990.000đ'}</span>
        </div>
        <button className="bento-add"><Plus size={24} /></button>
      </div>
    </div>
  </div>
);

const HomePage = ({ products }) => (
  <div className="premium-home">
    <section className="hero-v2">
      <div className="hero-glow"></div>
      <div className="hero-content">
        <div className="hero-tag">
          <Zap size={14} style={{ marginRight: 8 }} />
          Future of Microservices
        </div>
        <h1>Next Generation <span>E-Commerce</span></h1>
        <p>Hệ sinh thái mua sắm thượng lưu được vận hành bởi kiến trúc Microservices hiện đại nhất. Tốc độ, bảo mật và đẳng cấp hội tụ tại một điểm.</p>
        <div className="hero-actions">
          <Link to="/catalog" className="btn-glow">Bắt đầu trải nghiệm <ArrowRight size={20} /></Link>
          <button className="btn-outline">Khám phá công nghệ</button>
        </div>
      </div>
      
      <div className="hero-stats-bar">
        <div className="stat-item">
          <b>99.9%</b>
          <span>Uptime Reliability</span>
        </div>
        <div className="stat-item">
          <b>&lt; 50ms</b>
          <span>API Response</span>
        </div>
        <div className="stat-item">
          <b>Global</b>
          <span>Edge Network</span>
        </div>
      </div>
    </section>

    <section className="featured-grid-container">
      <div className="section-head">
        <div>
          <span className="hero-tag">Curated Selection</span>
          <h2>Tuyển Tập <span>Tinh Hoa</span></h2>
        </div>
        <Link to="/catalog" className="view-all">Xem tất cả siêu phẩm <ChevronRight size={20} /></Link>
      </div>
      <div className="bento-grid">
        {products.slice(0, 6).map((p, idx) => <ProductCard key={p.id} index={idx} product={{ productName: p.name, category: p.category, price: p.price }} />)}
      </div>
    </section>

    <section className="features-luxury">
      <div className="nav-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, padding: '100px 0' }}>
        <div className="feature-item">
          <Globe size={40} color="var(--accent)" />
          <h3>Kết nối toàn cầu</h3>
          <p>Hệ thống phân tán trên nền tảng Docker & Kubernetes.</p>
        </div>
        <div className="feature-item">
          <ShieldCheck size={40} color="var(--accent)" />
          <h3>Bảo mật tuyệt đối</h3>
          <p>Mã hóa dữ liệu đa tầng với chuẩn bảo mật ngân hàng.</p>
        </div>
        <div className="feature-item">
          <Headphones size={40} color="var(--accent)" />
          <h3>Hỗ trợ 24/7</h3>
          <p>Đội ngũ chuyên gia luôn sẵn sàng hỗ trợ bạn bất cứ lúc nào.</p>
        </div>
      </div>
    </section>
  </div>
);

const CatalogPage = ({ products }) => {
  return (
    <div className="catalog-v2">
      <div className="catalog-hero">
        <span className="hero-tag">Exclusive Catalog</span>
        <h1>Bộ Sưu Tập <span>Công Nghệ</span></h1>
        <p>Khám phá những thiết bị đỉnh cao, định nghĩa lại giới hạn của sự xa xỉ.</p>
      </div>
      
      <div className="catalog-container">
        <div className="bento-grid">
          {products.length > 0 ? (
            products.map((p, idx) => <ProductCard key={p.id} index={idx} product={{ productName: p.name, category: p.category, price: p.price }} />)
          ) : (
            <div className="no-products" style={{ gridColumn: '1 / -1' }}>
              <Briefcase size={80} opacity={0.1} />
              <h3>Đang cập nhật kho hàng...</h3>
              <p>Hệ thống đang đồng bộ hóa dữ liệu từ các kho hàng toàn cầu.</p>
              <button onClick={() => window.location.reload()} className="btn-glow" style={{ margin: '0 auto' }}>Làm mới trang</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminPage = ({ products, setProducts }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ name: '', category: '', price: '', stock: '' });

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData(product);
    } else {
      setEditingProduct(null);
      setFormData({ name: '', category: '', price: '', stock: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...formData, id: p.id } : p));
    } else {
      const nextId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
      setProducts([...products, { ...formData, id: nextId }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  return (
    <div className="admin-v2">
      <aside className="sidebar-v2">
        <div className="profile-section">
          <div className="avatar-v2">AD</div>
          <div className="profile-info">
            <h4 style={{ margin: 0 }}>Quản trị viên</h4>
            <span style={{ color: '#4ade80', fontSize: '12px', fontWeight: 700 }}>● Hệ thống trực tuyến</span>
          </div>
        </div>
        <nav className="side-nav">
          <button className={`side-link ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')} style={{width: '100%', textAlign: 'left', border: 'none', background: activeTab === 'overview' ? 'var(--surface)' : 'transparent', color: activeTab === 'overview' ? 'white' : 'var(--text-dim)', cursor: 'pointer'}}><LayoutDashboard size={20} /> Tổng quan</button>
          <button className={`side-link ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')} style={{width: '100%', textAlign: 'left', border: 'none', background: activeTab === 'products' ? 'var(--surface)' : 'transparent', color: activeTab === 'products' ? 'white' : 'var(--text-dim)', cursor: 'pointer'}}><Package size={20} /> Quản lý sản phẩm</button>
          <button className="side-link" onClick={() => alert('Chức năng Quản lý khách hàng đang được phát triển!')} style={{width: '100%', textAlign: 'left', border: 'none', background: 'transparent', color: 'var(--text-dim)', cursor: 'pointer'}}><Users size={20} /> Khách hàng</button>
          <button className="side-link" onClick={() => alert('Chức năng Quản lý đơn hàng đang được phát triển!')} style={{width: '100%', textAlign: 'left', border: 'none', background: 'transparent', color: 'var(--text-dim)', cursor: 'pointer'}}><ShoppingCart size={20} /> Đơn hàng mới</button>
        </nav>
      </aside>

      <main className="admin-main-v2">
        {activeTab === 'overview' ? (
          <>
            <header className="admin-header-v2">
              <div>
                <h2 style={{ margin: 0 }}>Bảng điều khiển</h2>
                <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>Chào mừng trở lại, hệ thống đang hoạt động ổn định.</p>
              </div>
            </header>
            <div className="admin-stats-v2">
              <div className="stat-box">
                <span>Tổng doanh thu</span>
                <b>$1,284,500</b>
                <div style={{ color: '#4ade80', fontSize: '12px', marginTop: 12 }}>+12.5% so với tháng trước</div>
              </div>
              <div className="stat-box">
                <span>Người dùng mới</span>
                <b>+2,450</b>
                <div style={{ color: '#4ade80', fontSize: '12px', marginTop: 12 }}>+5.2% so với tháng trước</div>
              </div>
              <div className="stat-box">
                <span>Tỷ lệ chuyển đổi</span>
                <b>3.8%</b>
                <div style={{ color: '#f87171', fontSize: '12px', marginTop: 12 }}>-0.4% so với tháng trước</div>
              </div>
            </div>
          </>
        ) : (
          <>
            <header className="admin-header-v2">
              <div>
                <h2 style={{ margin: 0 }}>Quản lý sản phẩm (CRUD)</h2>
                <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>Thêm, sửa, xóa và xem chi tiết kho hàng của bạn.</p>
              </div>
              <button className="premium-btn" onClick={() => handleOpenModal()} style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}>+ Thêm sản phẩm</button>
            </header>
            
            <div className="crud-table-container" style={{ background: 'var(--near-black)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600 }}>ID</th>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600 }}>Tên sản phẩm</th>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600 }}>Danh mục</th>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600 }}>Giá</th>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600 }}>Tồn kho</th>
                    <th style={{ padding: '20px', color: 'var(--text-dim)', fontWeight: 600, textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', transition: 'var(--transition)' }}>
                      <td style={{ padding: '20px' }}>#{p.id}</td>
                      <td style={{ padding: '20px', fontWeight: 600 }}>{p.name}</td>
                      <td style={{ padding: '20px' }}>{p.category}</td>
                      <td style={{ padding: '20px', color: 'var(--accent)', fontWeight: 700 }}>{Number(p.price).toLocaleString()}đ</td>
                      <td style={{ padding: '20px' }}>
                        <span style={{ padding: '4px 12px', background: p.stock > 20 ? 'rgba(74, 222, 128, 0.1)' : 'rgba(248, 113, 113, 0.1)', color: p.stock > 20 ? '#4ade80' : '#f87171', borderRadius: '100px', fontSize: '12px', fontWeight: 700 }}>
                          {p.stock} cái
                        </span>
                      </td>
                      <td style={{ padding: '20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button onClick={() => alert(`Chi tiết sản phẩm:\nID: ${p.id}\nTên: ${p.name}\nGiá: ${p.price}\nTồn kho: ${p.stock}`)} style={{ background: 'var(--surface)', border: 'none', color: 'white', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}><Eye size={16} /></button>
                          <button onClick={() => handleOpenModal(p)} style={{ background: 'var(--surface)', border: 'none', color: '#60a5fa', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(p.id)} style={{ background: 'var(--surface)', border: 'none', color: '#f87171', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* CRUD Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: 'var(--near-black)', border: '1px solid var(--border)', width: '500px', borderRadius: 'var(--radius-xl)', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>{editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}><X size={24} /></button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-dim)', fontSize: '14px' }}>Tên sản phẩm</label>
                <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'white', fontSize: '15px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-dim)', fontSize: '14px' }}>Danh mục</label>
                <input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'white', fontSize: '15px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-dim)', fontSize: '14px' }}>Giá (VNĐ)</label>
                  <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'white', fontSize: '15px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-dim)', fontSize: '14px' }}>Tồn kho</label>
                  <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', color: 'white', fontSize: '15px' }} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'var(--surface)', color: 'white', border: '1px solid var(--border)', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: 600 }}>Hủy</button>
              <button onClick={handleSave} style={{ background: 'var(--accent)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: 600 }}>{editingProduct ? 'Cập nhật' : 'Thêm mới'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  const [products, setProducts] = useState([
    { id: 1, name: 'RainForest Elite Book', category: 'Laptops', price: 29990000, stock: 45 },
    { id: 2, name: 'Quantum Core Watch', category: 'Wearables', price: 8500000, stock: 12 },
    { id: 3, name: 'HyperDrive SSD 2TB', category: 'Storage', price: 4200000, stock: 89 },
    { id: 4, name: 'Nexus Vision Pro', category: 'VR/AR', price: 89000000, stock: 5 },
    { id: 5, name: 'Aero Mech Keyboard', category: 'Accessories', price: 3500000, stock: 150 },
    { id: 6, name: 'Sonic Pods Gen 3', category: 'Audio', price: 5490000, stock: 200 }
  ]);

  return (
    <Router>
      <div className="premium-app">
        <Navbar />
        <main className="content-v2">
          <Routes>
            <Route path="/" element={<HomePage products={products} />} />
            <Route path="/catalog" element={<CatalogPage products={products} />} />
            <Route path="/admin" element={<AdminPage products={products} setProducts={setProducts} />} />
            <Route path="/cart" element={<div className="catalog-v2" style={{ textAlign: 'center' }}><h2>Giỏ hàng đang trống</h2></div>} />
            <Route path="/login" element={<div className="catalog-v2" style={{ textAlign: 'center' }}><h2>Đăng nhập hệ thống</h2></div>} />
          </Routes>
        </main>
        <footer className="footer-v2">
          <div className="footer-content-v2">
            <div className="footer-brand">
              <div className="logo white">RAIN<span>FOREST</span></div>
              <p>RainForest là biểu tượng của sự đổi mới trong ngành thương mại điện tử, mang đến những trải nghiệm mua sắm không giới hạn trên nền tảng công nghệ Microservices.</p>
            </div>
            <div className="footer-links-v2">
              <div className="link-group">
                <h4>Hệ sinh thái</h4>
                <span>Sản phẩm</span><span>Thương hiệu</span><span>Dịch vụ</span>
              </div>
              <div className="link-group">
                <h4>Pháp lý</h4>
                <span>Bảo mật</span><span>Điều khoản</span><span>Liên hệ</span>
              </div>
            </div>
          </div>
          <div className="footer-bottom-v2">
            <p>&copy; 2026 RainForest Microservices Inc. Crafted with Passion for Excellence.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
