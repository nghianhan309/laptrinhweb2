import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, Package, Users, LayoutDashboard, Search, Plus, 
  ArrowRight, ArrowLeft, ShieldCheck, Truck, Headphones, ChevronRight, Briefcase,
  Star, Zap, Globe, Cpu, Edit2, Trash2, Eye, X, Check, Hexagon, Sparkles, UserCircle, LogOut, CreditCard, Key
} from 'lucide-react';
import './App.css';

const DynamicBackground = () => (
  <div className="aurora-bg">
    <div className="aurora-blob blob-1"></div>
    <div className="aurora-blob blob-2"></div>
    <div className="aurora-blob blob-3"></div>
  </div>
);

// --- Custom Global Toast Notification System ---
window.showToast = (message, type = 'success') => {
  const event = new CustomEvent('show-toast', { detail: { message, type } });
  window.dispatchEvent(event);
};

window.alert = (message) => {
  const lowerMsg = String(message).toLowerCase();
  const type = (lowerMsg.includes('lỗi') || lowerMsg.includes('cảnh báo') || lowerMsg.includes('thất bại')) ? 'error' : 'success';
  window.showToast(message, type);
};

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (e) => {
      const id = Date.now() + Math.random();
      setToasts(prev => [...prev, { id, ...e.detail }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 4000);
    };
    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast-message toast-${t.type}`}>
          {t.type === 'success' ? <Sparkles size={18} /> : <ShieldCheck size={18} />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};

const Navbar = ({ cartItems, categories = [] }) => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (location.pathname.startsWith('/admin')) return null;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <Link to="/" className="logo">
          <div className="logo-icon-wrapper">
            <div className="logo-icon-glow"></div>
            <Hexagon size={28} color="var(--aurora-cyan)" style={{ position: 'relative', zIndex: 1 }} />
          </div>
          <span className="logo-text">RAIN<span>FOREST</span></span>
        </Link>

        <div className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Trang chủ</Link>
          <div className="nav-dropdown-wrapper">
            <Link to="/catalog" className={`nav-link ${location.pathname === '/catalog' ? 'active' : ''}`}>Cửa hàng</Link>
            <div className="nav-dropdown">
              {categories.map(cat => (
                <Link key={cat} to={`/catalog?category=${encodeURIComponent(cat)}`} className="nav-dropdown-item">{cat}</Link>
              ))}
              {categories.length === 0 && (
                <div className="nav-dropdown-item" style={{ opacity: 0.5 }}>Chưa có danh mục</div>
              )}
            </div>
          </div>
          <Link to="/blog" className={`nav-link ${location.pathname === '/blog' ? 'active' : ''}`}>Bài viết</Link>
        </div>

        <div className="nav-actions">
          {localStorage.getItem('auth_token') && (
            <Link to="/orders" className="cart-trigger" title="Đơn hàng của tôi">
              <Package size={20} />
            </Link>
          )}
          <Link to="/cart" className="cart-trigger" title="Giỏ hàng">
            <ShoppingCart size={20} />
            <span className="cart-badge">{cartItems?.length || 0}</span>
          </Link>
          
          {localStorage.getItem('auth_token') ? (
            <Link to="/profile" className="btn-primary">
              <UserCircle size={18} style={{ marginRight: '8px' }} />
              <span>Hồ sơ</span>
            </Link>
          ) : (
            <Link to="/login" className="btn-primary">
              <span>Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const ProductCard = ({ product, index, addToCart }) => (
  <div className="product-glass-card" style={{ animationDelay: `${index * 0.1}s`, position: 'relative' }}>
    <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div className="product-img-wrapper" style={{ overflow: 'hidden', position: 'relative', borderRadius: '30px' }}>
        <div className="product-glow"></div>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.productName} style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0, zIndex: 1, padding: '20px' }} />
        ) : (
          <Cpu size={140} strokeWidth={0.5} style={{ position: 'relative', zIndex: 1 }} />
        )}
      </div>
      <span className="product-category">{product.category || 'High-Tech'}</span>
      <h3 className="product-title">{product.productName || 'RainForest Device'}</h3>
      <p className="product-desc" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '44px' }}>
        {product.discription?.replace(/^\[.*?\]\n/, '') || 'Thiết kế nguyên khối, hiệu năng vượt thời gian.'}
      </p>
    </Link>
    <div className="product-footer">
      <div>
        <span className="price-label">Giá khởi điểm</span>
        <span className="price-value">{product.price ? `${product.price.toLocaleString()}đ` : 'Liên hệ'}</span>
      </div>
      {product.availability > 0 ? (
        <button className="add-btn" onClick={(e) => { e.preventDefault(); addToCart(product); }}><Plus size={24} /></button>
      ) : (
        <span style={{ color: '#ef4444', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', height: '44px' }}>Hết hàng</span>
      )}
    </div>
  </div>
);

const ProductDetailPage = ({ products, addToCart }) => {
  const { id } = useParams();
  const initialProduct = products.find(p => p.id === parseInt(id));

  if (!initialProduct) {
    return <div style={{ paddingTop: '150px', textAlign: 'center', minHeight: '100vh' }}><h2>Không tìm thấy sản phẩm</h2></div>;
  }

  // Group all products with the same name to find variants
  const variants = products.filter(p => p.productName === initialProduct.productName).map(p => {
    let color = '';
    let capacity = '';
    let vType = 'Cấu hình';
    let desc = p.discription || '';
    const match = desc.match(/^\[(.*?)\]\n([\s\S]*)$/);
    if (match) {
      const specs = match[1].split(' | ');
      specs.forEach(spec => {
        if (spec.startsWith('Màu: ')) color = spec.replace('Màu: ', '').trim();
        else {
          const [k, ...v] = spec.split(': ');
          if (k && v.length) {
            vType = k.trim();
            capacity = v.join(': ').trim();
          }
        }
      });
    }
    // Clean all metadata lines from description
    desc = desc.replace(/^\[.*?\]\n/gm, '').trim();
    return { ...p, parsedColor: color, parsedCapacity: capacity, variantType: vType, cleanDesc: desc };
  });

  const displayVariantType = variants[0]?.variantType || 'Cấu hình';

  const availableColors = [...new Set(variants.map(v => v.parsedColor).filter(Boolean))];
  
  const parseCapacityValue = (cap) => {
    if (!cap) return 0;
    let val = parseFloat(cap);
    if (isNaN(val)) return 0;
    if (cap.toUpperCase().includes('TB')) return val * 1024;
    return val;
  };
  
  const availableCapacities = [...new Set(variants.map(v => v.parsedCapacity).filter(Boolean))]
    .sort((a, b) => parseCapacityValue(a) - parseCapacityValue(b));

  const initialVariant = variants.find(v => v.id === initialProduct.id);
  const [selectedColor, setSelectedColor] = useState(initialVariant.parsedColor || availableColors[0] || '');
  const [selectedCapacity, setSelectedCapacity] = useState(initialVariant.parsedCapacity || availableCapacities[0] || '');

  // Find the exact variant based on selection for inventory check
  const exactVariant = variants.find(v => v.parsedColor === selectedColor && v.parsedCapacity === selectedCapacity);
  const currentAvailability = exactVariant ? exactVariant.availability : 0;

  // Find the base variant for adding to cart (prefer exact match, else fallback)
  let cartVariant = exactVariant;
  if (!cartVariant) {
    cartVariant = variants.find(v => v.parsedCapacity === selectedCapacity) || variants.find(v => v.parsedColor === selectedColor) || variants[0];
  }

  // Price is determined by Capacity, Image is determined by Color
  const priceVariant = variants.find(v => v.parsedCapacity === selectedCapacity) || cartVariant;
  const imageVariant = variants.find(v => v.parsedColor === selectedColor) || cartVariant;

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '80px', maxWidth: '1200px', margin: '0 auto', padding: '120px 20px 80px' }}>
      <Link to="/catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-dim)', textDecoration: 'none', marginBottom: '40px', fontSize: '15px' }}>
        <ArrowRight size={18} style={{ transform: 'rotate(180deg)' }} /> Trở lại Cửa hàng
      </Link>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '60px', alignItems: 'center' }}>
        <div className="feature-glass-card" style={{ padding: '0', overflow: 'hidden', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '30px' }}>
          <div className="product-glow"></div>
          {imageVariant.imageUrl ? (
            <img src={imageVariant.imageUrl} alt={cartVariant.productName} style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'relative', zIndex: 1, padding: '20px' }} />
          ) : (
            <Cpu size={140} strokeWidth={0.5} style={{ position: 'relative', zIndex: 1, opacity: 0.5 }} />
          )}
        </div>
        
        <div>
          <span className="hero-pill" style={{ marginBottom: '16px', display: 'inline-block' }}>{cartVariant.category}</span>
          <h1 style={{ fontSize: '48px', marginBottom: '16px', fontWeight: 800 }}>{cartVariant.productName}</h1>
          <div style={{ fontSize: '36px', color: 'var(--aurora-cyan)', fontWeight: 700, marginBottom: '24px' }}>
            {priceVariant.price?.toLocaleString()}đ
          </div>
          
          <div style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-dim)', marginBottom: '32px', whiteSpace: 'pre-wrap' }}>
            {initialVariant.cleanDesc || 'Thiết kế nguyên khối, hiệu năng vượt thời gian.'}
          </div>

          {availableCapacities.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '14px', color: 'var(--text-dim)', marginBottom: '12px' }}>Chọn {displayVariantType}:</div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {availableCapacities.map(cap => (
                  <button 
                    key={cap}
                    onClick={() => setSelectedCapacity(cap)}
                    style={{ 
                      padding: '10px 20px', 
                      borderRadius: '12px', 
                      border: selectedCapacity === cap ? '1px solid var(--aurora-cyan)' : '1px solid var(--glass-border)', 
                      background: selectedCapacity === cap ? 'rgba(45, 212, 191, 0.1)' : 'rgba(0,0,0,0.03)',
                      color: selectedCapacity === cap ? 'var(--aurora-cyan)' : 'var(--text-main)',
                      cursor: 'pointer',
                      fontWeight: selectedCapacity === cap ? 600 : 400
                    }}
                  >
                    {cap}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableColors.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <div style={{ fontSize: '14px', color: 'var(--text-dim)', marginBottom: '12px' }}>Chọn Màu sắc:</div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {availableColors.map(color => (
                  <button 
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    style={{ 
                      padding: '10px 20px', 
                      borderRadius: '12px', 
                      border: selectedColor === color ? '1px solid var(--aurora-purple)' : '1px solid var(--glass-border)', 
                      background: selectedColor === color ? 'rgba(168, 85, 247, 0.1)' : 'rgba(0,0,0,0.03)',
                      color: selectedColor === color ? 'var(--aurora-purple)' : 'var(--text-main)',
                      cursor: 'pointer',
                      fontWeight: selectedColor === color ? 600 : 400
                    }}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={() => addToCart(cartVariant)} 
              disabled={currentAvailability === 0}
              className="btn-primary" 
              style={{ 
                padding: '18px 40px', fontSize: '18px', flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', minWidth: '250px',
                opacity: currentAvailability === 0 ? 0.5 : 1, cursor: currentAvailability === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              <ShoppingCart size={22} /> {currentAvailability > 0 ? 'Thêm vào giỏ hàng' : 'Hết hàng'}
            </button>
            <div style={{ color: currentAvailability > 0 ? '#10b981' : '#ef4444', fontWeight: 600, padding: '18px 30px', background: 'rgba(0,0,0,0.02)', borderRadius: '100px', border: '1px solid var(--glass-border)' }}>
              {currentAvailability > 0 ? `Còn ${currentAvailability} máy` : 'Tạm hết hàng'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ARTICLES_DATA = [
  { id: 1, title: 'Đánh giá chi tiết iPhone 15 Pro: Có đáng nâng cấp?', date: '16/07/2026', category: 'Review', summary: 'Apple đã mang đến những nâng cấp gì trên dòng Pro năm nay? Cùng tìm hiểu chi tiết về chip A17 Pro và khung viền Titanium.', image: '/blog/blog_iphone15pro_1784223710982.png', content: '<p>iPhone 15 Pro năm nay đã mang đến sự thay đổi ngoạn mục về thiết kế khi chuyển sang sử dụng chất liệu <strong>Titanium hạng không gian</strong>. Thay đổi này không chỉ giúp máy nhẹ hơn đáng kể (chỉ 187g so với 206g của thế hệ trước) mà còn tăng độ bền bỉ khi va đập.</p><p>Sức mạnh cốt lõi đến từ <strong>chip A17 Pro</strong> tiến trình 3nm đầu tiên trên thế giới. Nhờ đó, hiệu năng chơi game được nâng lên tầm cao mới với công nghệ Ray Tracing phần cứng, biến iPhone 15 Pro thành một cỗ máy console cầm tay thực thụ.</p><p>Hệ thống camera cũng được tinh chỉnh với cảm biến chính 48MP lớn hơn, hỗ trợ chụp mặc định 24MP cho độ chi tiết ấn tượng. Đặc biệt, cổng sạc USB-C thay thế Lightning là một điểm cộng khổng lồ cho hệ sinh thái công nghệ.</p>' },
  { id: 2, title: 'Top 5 Laptop dành cho lập trình viên năm 2026', date: '14/07/2026', category: 'Kinh nghiệm', summary: 'Tổng hợp danh sách các cỗ máy mạnh mẽ nhất giúp bạn code mượt mà, render nhanh chóng và pin trâu bò.', image: '/blog/blog_laptops_1784223722141.png', content: '<p>Một lập trình viên chuyên nghiệp luôn cần một chiếc laptop đáp ứng được các tiêu chí: CPU mạnh mẽ, RAM dồi dào, màn hình hiển thị tốt và bàn phím gõ sướng. Dưới đây là top 5 lựa chọn tốt nhất hiện nay:</p><ul><li><strong>1. MacBook Pro 14-inch (M3 Pro)</strong>: Chiếc máy toàn diện nhất với hiệu năng vượt trội, pin dùng cả ngày và màn hình Mini-LED xuất sắc. Phù hợp cho iOS dev và Web dev.</li><li><strong>2. Dell XPS 15</strong>: Lựa chọn hàng đầu cho fan Windows với thiết kế viền mỏng vô cực, màn hình OLED 4K và cấu hình Intel Gen 14 kết hợp RTX 4060.</li><li><strong>3. ThinkPad X1 Carbon Gen 12</strong>: Huyền thoại bàn phím. Dành cho những ai đánh máy nhiều và cần một cỗ máy mỏng nhẹ, siêu bền.</li><li><strong>4. ASUS ROG Zephyrus G14</strong>: Khi bạn vừa muốn code, vừa muốn cày game AAA. Thiết kế nhỏ gọn 14-inch nhưng mang trong mình sức mạnh khủng.</li><li><strong>5. MacBook Air 15-inch (M3)</strong>: Lựa chọn kinh tế hơn cho sinh viên IT hoặc những ai code các dự án nhẹ nhàng, cần màn hình lớn.</li></ul>' },
  { id: 3, title: 'Kiến trúc Microservices là gì? Ưu nhược điểm ra sao?', date: '10/07/2026', category: 'Công nghệ', summary: 'Cùng mổ xẻ kiến trúc phần mềm đang làm mưa làm gió hiện nay, từ khái niệm đến cách triển khai thực tế trên Docker.', image: '/blog/blog_microservices_1784223731502.png', content: '<p>Trong kỷ nguyên Cloud-Native, <strong>Microservices</strong> không còn là một khái niệm xa lạ. Thay vì xây dựng một ứng dụng Monolithic (nguyên khối) khổng lồ, Microservices chia nhỏ ứng dụng thành các dịch vụ độc lập, mỗi dịch vụ đảm nhận một nghiệp vụ riêng biệt.</p><p><strong>Ưu điểm:</strong></p><ul><li><strong>Dễ mở rộng:</strong> Chỉ cần tăng tài nguyên cho dịch vụ nào đang chịu tải cao (ví dụ: Checkout Service) mà không cần mở rộng cả hệ thống.</li><li><strong>Linh hoạt công nghệ:</strong> Mỗi service có thể viết bằng một ngôn ngữ khác nhau (Java cho Backend, Node.js cho Frontend, Python cho AI).</li><li><strong>Dễ bảo trì:</strong> Lỗi ở một service sẽ không làm sập toàn bộ hệ thống (nếu thiết kế tốt với Hystrix/Circuit Breaker).</li></ul><p><strong>Nhược điểm:</strong></p><p>Triển khai cực kỳ phức tạp. Bạn sẽ phải đối mặt với các vấn đề về phân tán dữ liệu, giám sát log (ELK stack), truy xuất lỗi (Zipkin), và quản lý cấu hình (Config Server). Đó là lý do Docker và Kubernetes trở thành kỹ năng bắt buộc khi làm Microservices.</p>' },
  { id: 4, title: 'So sánh Samsung Galaxy S24 Ultra và iPhone 15 Pro Max', date: '05/07/2026', category: 'So sánh', summary: 'Cuộc chiến không hồi kết giữa hai gã khổng lồ công nghệ. Ai sẽ là ông vua smartphone năm nay?', image: '/blog/blog_s24_vs_iphone_1784223740645.png', content: '<p>Năm nay, cuộc chiến giữa Apple và Samsung trở nên khốc liệt hơn bao giờ hết khi cả hai thiết bị cao cấp nhất đều được trang bị vật liệu Titanium và hàng loạt tính năng AI mới.</p><p><strong>Thiết kế & Màn hình:</strong> Galaxy S24 Ultra giữ nguyên vẻ vuông vức nam tính với màn hình phẳng 6.8 inch chống lóa siêu tốt. Trong khi đó, iPhone 15 Pro Max mềm mại hơn ở các góc cạnh và sở hữu màn hình Dynamic Island quen thuộc.</p><p><strong>Camera:</strong> S24 Ultra nổi bật với khả năng Zoom quang 5x 50MP kết hợp AI xử lý ảnh bá đạo, rất thích hợp chụp đêm và đi đu idol. iPhone 15 Pro Max cũng có Zoom quang 5x nhưng thiên về khả năng quay video ProRes Log chuyên nghiệp dành cho dân làm phim.</p><p><strong>Trải nghiệm AI:</strong> Samsung năm nay đặt cược lớn vào Galaxy AI với các tính năng như Khoanh vùng tìm kiếm (Circle to Search), dịch trực tiếp cuộc gọi và tóm tắt AI. Apple tuy chậm chân hơn nhưng iOS 18 hứa hẹn sẽ mang đến Apple Intelligence không hề kém cạnh.</p><p><strong>Kết luận:</strong> Chọn iPhone nếu bạn thích sự ổn định, quay video đỉnh và hệ sinh thái Apple. Chọn Galaxy S24 Ultra nếu bạn là người thích vọc vạch công nghệ mới, thiết kế màn hình siêu lớn và cần bút S-Pen.</p>' },
];

const HomePage = ({ products, addToCart }) => (
  <>
    <section className="hero-section">
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, overflow: 'hidden' }}>
        <img src="/hero_banner.png" alt="Technology Banner Background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 23, 0.6)' }}></div>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, transparent 40%, var(--space-black) 100%)' }}></div>
      </div>
      <div className="hero-pill">
        <div className="dot"></div>
        Microservices Architecture v2.0
      </div>
      <h1>
        <span className="gradient-text">Next Generation</span>
        <span className="glow-text">E-Commerce</span>
      </h1>
      <p>Trải nghiệm mua sắm không giới hạn trên nền tảng Cloud Native phân tán. Đẳng cấp, bảo mật và tốc độ hội tụ tại một điểm duy nhất.</p>
      <div className="hero-actions" style={{ marginBottom: '60px' }}>
        <Link to="/catalog" className="btn-primary">
          <span>Bắt đầu trải nghiệm</span> <ArrowRight size={18} style={{ marginLeft: 8, verticalAlign: 'middle' }} />
        </Link>
        <Link to="/blog" className="btn-secondary">Khám phá công nghệ</Link>
      </div>
    </section>

    <section className="features-grid">
      <div className="feature-glass-card">
        <div className="feature-icon"><Globe size={32} /></div>
        <h3>Mạng Lưới Toàn Cầu</h3>
        <p>Hệ thống phân tán Kubernetes tự động scale đảm bảo uptime 99.99%.</p>
      </div>
      <div className="feature-glass-card">
        <div className="feature-icon"><ShieldCheck size={32} /></div>
        <h3>Bảo Mật Lượng Tử</h3>
        <p>Mã hóa dữ liệu end-to-end với tiêu chuẩn bảo mật khắt khe nhất.</p>
      </div>
      <div className="feature-glass-card">
        <div className="feature-icon"><Sparkles size={32} /></div>
        <h3>Trải Nghiệm Xa Xỉ</h3>
        <p>Giao diện Glassmorphism độc quyền tối ưu hóa trên mọi thiết bị.</p>
      </div>
    </section>

    <section style={{ padding: '80px 0' }}>
      <div className="section-header" style={{ paddingTop: '40px' }}>
        <h2>Tuyển Tập <span>Tinh Hoa</span></h2>
      </div>
      <div className="products-grid">
        {products.slice(0, 3).map((p, idx) => (
          <ProductCard key={p.id} index={idx} product={p} addToCart={addToCart} />
        ))}
      </div>
    </section>

    <section style={{ padding: '40px 0 100px' }}>
      <div className="section-header">
        <h2>Góc <span>Công Nghệ</span></h2>
        <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Tin tức mới nhất từ hệ sinh thái của chúng tôi</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {ARTICLES_DATA.slice(0, 3).map(article => (
          <div key={article.id} className="feature-glass-card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ width: '100%', height: '180px', background: `url(${article.image}) center/cover no-repeat` }}></div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span className="hero-pill" style={{ padding: '4px 12px', fontSize: '12px', minWidth: 'fit-content' }}>{article.category}</span>
                <span style={{ color: 'var(--text-dim)', fontSize: '13px' }}>{article.date}</span>
              </div>
              <h3 style={{ fontSize: '20px', lineHeight: '1.4' }}>{article.title}</h3>
              <Link to={`/blog/${article.id}`} style={{ color: '#2563eb', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', marginTop: 'auto', paddingTop: '12px', fontWeight: 600, fontSize: '14px' }}>
                Đọc chi tiết <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  </>
);

const CatalogPage = ({ products, addToCart }) => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialCategory = searchParams.get('category') || 'Tất cả';
  
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeColor, setActiveColor] = useState('Tất cả màu');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) {
      setActiveCategory(cat);
    }
  }, [location.search]);
  
  // Parse variants and group by product name
  const groupedProductsMap = {};
  const allColors = new Set();
  
  products.forEach(p => {
    let color = '';
    const match = (p.discription || '').match(/^\[(.*?)\]\n([\s\S]*)$/);
    if (match) {
      const specs = match[1].split(' | ');
      specs.forEach(spec => {
        if (spec.startsWith('Màu: ')) color = spec.replace('Màu: ', '').trim();
      });
    }
    
    if (color) allColors.add(color);
    p.parsedColor = color;
    
    if (!groupedProductsMap[p.productName]) {
      groupedProductsMap[p.productName] = [];
    }
    groupedProductsMap[p.productName].push(p);
  });
  
  const colors = ['Tất cả màu', ...Array.from(allColors)];
  const categories = ['Tất cả', ...new Set(products.map(p => p.category))];
  
  // Filter and pick representative product for each group
  const filteredGroups = Object.values(groupedProductsMap).map(group => {
    // Check if group matches search query
    if (searchQuery.trim() !== '' && !group[0].productName.toLowerCase().includes(searchQuery.toLowerCase())) {
      return null;
    }
    
    // Check if group matches category filter
    if (activeCategory !== 'Tất cả' && group[0].category !== activeCategory) return null;
    
    // Check if group matches color filter
    if (activeColor !== 'Tất cả màu') {
      const matchingVariant = group.find(p => p.parsedColor === activeColor);
      if (!matchingVariant) return null;
      return matchingVariant; // use the matching variant as representative so the image/price matches the color
    }
    
    return group[0]; // default representative
  }).filter(Boolean);

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
      <div className="section-header">
        <div className="hero-pill" style={{ margin: '0 auto 24px', width: 'fit-content' }}>
          <Sparkles size={14} style={{ marginRight: 8, color: 'var(--aurora-cyan)' }} />
          Exclusive Catalog
        </div>
        <h2>Bộ Sưu Tập <span>Công Nghệ</span></h2>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto 40px', position: 'relative', padding: '0 20px' }}>
        <Search size={20} style={{ position: 'absolute', left: '40px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
        <input 
          type="text" 
          placeholder="Tìm kiếm sản phẩm (ví dụ: iPhone, Samsung)..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', padding: '16px 20px 16px 54px', borderRadius: '100px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', color: 'var(--text-main)', fontSize: '15px', outline: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', transition: 'var(--transition)' }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--aurora-cyan)'; e.target.style.boxShadow = '0 0 0 4px rgba(6,182,212,0.1)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.03)'; }}
        />
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '20px', flexWrap: 'wrap', padding: '0 20px' }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            onClick={() => setActiveCategory(cat)}
            style={{ 
              padding: '10px 24px', 
              borderRadius: '100px', 
              border: activeCategory === cat ? '1px solid var(--aurora-cyan)' : '1px solid var(--glass-border)',
              background: activeCategory === cat ? 'rgba(45, 212, 191, 0.1)' : 'rgba(0,0,0,0.03)',
              color: activeCategory === cat ? 'var(--aurora-cyan)' : 'var(--text-dim)',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.3s ease'
            }}
          >
            {cat}
          </button>
        ))}
      </div>
      
      {colors.length > 1 && (
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '40px', flexWrap: 'wrap', padding: '0 20px' }}>
          {colors.map(col => (
            <button 
              key={col} 
              onClick={() => setActiveColor(col)}
              style={{ 
                padding: '6px 16px', 
                borderRadius: '100px', 
                border: activeColor === col ? '1px solid var(--aurora-purple)' : '1px dashed var(--glass-border)',
                background: activeColor === col ? 'rgba(168, 85, 247, 0.1)' : 'transparent',
                color: activeColor === col ? 'var(--aurora-purple)' : 'var(--text-dim)',
                cursor: 'pointer',
                fontSize: '13px',
                transition: 'all 0.3s ease'
              }}
            >
              {col}
            </button>
          ))}
        </div>
      )}
      
      <div className="products-grid">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((p, idx) => <ProductCard key={p.id} index={idx} product={p} addToCart={addToCart} />)
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px', background: 'var(--glass-bg)', backdropFilter: 'var(--blur)', borderRadius: '30px', border: '1px solid var(--glass-border)' }}>
            <Briefcase size={64} style={{ opacity: 0.2, marginBottom: 24 }} />
            <h3>Không có sản phẩm nào.</h3>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminPage = ({ products, fetchProducts }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ productName: '', category: '', price: '', availability: '', discription: 'Sản phẩm cao cấp', color: '', capacity: '', variantType: 'Cấu hình', imageUrl: '' });
  const [customCategories, setCustomCategories] = useState(() => JSON.parse(localStorage.getItem('customCats') || '[]'));
  const [editUserModal, setEditUserModal] = useState(null);

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem('admin_auth_token');
      const username = localStorage.getItem('admin_username');
      if (!token) {
        window.location.href = '/admin/login';
        return;
      }
      try {
        const res = await fetch(`http://localhost:8900/api/accounts/users?name=${encodeURIComponent(username)}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const roleName = data.role?.roleName || '';
          if (roleName !== 'ADMIN' && roleName !== 'ROLE_ADMIN') {
            alert('Cảnh báo: Bạn không có quyền truy cập trang Quản trị!');
            localStorage.removeItem('admin_auth_token');
            localStorage.removeItem('admin_username');
            window.location.href = '/login';
          }
        } else {
          window.location.href = '/admin/login';
        }
      } catch (err) {
        console.error(err);
      }
    };
    verifyAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_auth_token');
    localStorage.removeItem('admin_username');
    window.location.href = '/admin/login';
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_auth_token');
    try {
      const url = newProduct.id ? `http://localhost:8900/api/catalog/admin/products/${newProduct.id}` : 'http://localhost:8900/api/catalog/admin/products';
      const method = newProduct.id ? 'PUT' : 'POST';
      let finalDescription = newProduct.discription;
      let attributes = [];
      if (newProduct.capacity) attributes.push(`${newProduct.variantType || 'Cấu hình'}: ${newProduct.capacity}`);
      if (newProduct.color) attributes.push(`Màu: ${newProduct.color}`);
      if (attributes.length > 0) {
        finalDescription = `[${attributes.join(' | ')}]\n${finalDescription}`;
      }

      const { color, capacity, ...productPayload } = newProduct;
      productPayload.discription = finalDescription;
      productPayload.price = Number(newProduct.price);
      productPayload.availability = Number(newProduct.availability);

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(productPayload)
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewProduct({ productName: '', category: '', price: '', availability: '', discription: 'Sản phẩm cao cấp', color: '', capacity: '', variantType: 'Cấu hình', imageUrl: '' });
        await fetchProducts();
        alert(newProduct.id ? 'Cập nhật sản phẩm thành công!' : 'Thêm sản phẩm thành công!');
      } else {
        const errText = await res.text();
        console.error("Lỗi từ server:", errText);
        alert(`Lỗi cập nhật (${res.status}): ${errText.substring(0, 100) || 'Dữ liệu không hợp lệ!'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối máy chủ!');
    }
  };

  const handleAddCategory = () => {
    const newCat = window.prompt('Nhập tên Danh mục mới:');
    if (!newCat || newCat.trim() === '') return;
    const trimmed = newCat.trim();
    if (products.some(p => p.category === trimmed) || customCategories.includes(trimmed)) {
      alert('Lỗi: Danh mục này đã tồn tại!');
      return;
    }
    const updated = [...customCategories, trimmed];
    setCustomCategories(updated);
    localStorage.setItem('customCats', JSON.stringify(updated));
    alert(`Thêm danh mục thành công: ${trimmed}`);
  };

  const handleEditCategory = async (oldCat) => {
    const newCat = window.prompt(`Nhập tên mới cho danh mục "${oldCat}":`, oldCat);
    if (!newCat || newCat === oldCat) return;
    const token = localStorage.getItem('admin_auth_token');
    
    const productsInCat = products.filter(p => p.category === oldCat);
    if (productsInCat.length > 0) {
      for (const p of productsInCat) {
        await fetch(`http://localhost:8900/api/catalog/admin/products/${p.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ ...p, category: newCat })
        });
      }
      await fetchProducts();
    }
    
    if (customCategories.includes(oldCat)) {
      const updated = customCategories.map(c => c === oldCat ? newCat : c);
      setCustomCategories(updated);
      localStorage.setItem('customCats', JSON.stringify(updated));
    }
    
    alert(`Đổi tên danh mục thành công: ${newCat}!`);
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`CẢNH BÁO: Bạn sắp xóa danh mục "${cat}". Toàn bộ sản phẩm trong danh mục này cũng sẽ bị xóa vĩnh viễn. Bạn có chắc chắn không?`)) return;
    const token = localStorage.getItem('admin_auth_token');
    
    const productsInCat = products.filter(p => p.category === cat);
    if (productsInCat.length > 0) {
      for (const p of productsInCat) {
        await fetch(`http://localhost:8900/api/catalog/admin/products/${p.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      await fetchProducts();
    }
    
    if (customCategories.includes(cat)) {
      const updated = customCategories.filter(c => c !== cat);
      setCustomCategories(updated);
      localStorage.setItem('customCats', JSON.stringify(updated));
    }
    
    alert(`Đã xóa danh mục "${cat}" và các sản phẩm liên quan!`);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct({ ...newProduct, imageUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch(`http://localhost:8900/api/catalog/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchProducts();
      } else {
        alert('Lỗi xóa sản phẩm. Cần quyền ADMIN!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [users, setUsers] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [selectedAdminOrder, setSelectedAdminOrder] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem('admin_auth_token');
      try {
        const res = await fetch('http://localhost:8900/api/accounts/users', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    const fetchAdminOrders = async () => {
      const token = localStorage.getItem('admin_auth_token');
      try {
        const res = await fetch('http://localhost:8900/api/shop/order', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAdminOrders(data);
        } else {
          setAdminOrders([]);
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (activeTab === 'overview') {
      fetchUsers();
      fetchAdminOrders();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'orders') {
      fetchAdminOrders();
      const intervalId = setInterval(fetchAdminOrders, 5000);
      return () => clearInterval(intervalId);
    }
  }, [activeTab]);

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đơn hàng này?')) return;
    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch(`http://localhost:8900/api/shop/order/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setAdminOrders(prev => prev.filter(o => o.id !== id));
      } else {
        alert('Lỗi xóa đơn hàng!');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối!');
    }
  };

  const handleEditOrder = async (order) => {
    const newStatus = window.prompt('Nhập trạng thái mới cho đơn hàng (ví dụ: COMPLETED, CANCELLED):', order.status);
    if (!newStatus || newStatus === order.status) return;
    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch(`http://localhost:8900/api/shop/order/${order.id}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setAdminOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: newStatus } : o));
      } else {
        alert('Lỗi cập nhật trạng thái đơn hàng!');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối!');
    }
  };


  const handleAddUser = async () => {
    const userName = window.prompt('Nhập Tên tài khoản (Email/Username) mới:');
    if (!userName || userName.trim() === '') return;
    const userPassword = window.prompt('Nhập Mật khẩu:');
    if (!userPassword || userPassword.trim() === '') return;
    
    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch('http://localhost:8900/api/accounts/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ userName: userName.trim(), userPassword: userPassword })
      });
      if (res.ok) {
        alert('Đã thêm khách hàng mới thành công!');
        // Refresh users
        const fetchRes = await fetch('http://localhost:8900/api/accounts/users', { headers: { 'Authorization': `Bearer ${token}` } });
        if (fetchRes.ok) setUsers(await fetchRes.json());
      } else {
        alert('Lỗi: Không thể thêm tài khoản!');
      }
    } catch (err) { console.error(err); }
  };

  const handleEditUser = (user) => {
    setEditUserModal({
      ...user,
      newPassword: '', 
      roleName: user.role?.roleName || 'ROLE_USER',
      activeStatus: user.active === 1
    });
  };

  const submitEditUser = async (e) => {
    e.preventDefault();
    const updatedUser = { 
      userName: editUserModal.userName, 
      userPassword: editUserModal.newPassword || '', 
      active: editUserModal.activeStatus ? 1 : 0,
      role: { roleName: editUserModal.roleName }
    };

    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/users/${editUserModal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updatedUser)
      });
      if (res.ok) {
        if(window.showToast) window.showToast('Cập nhật tài khoản thành công!', 'success');
        else alert('Cập nhật tài khoản thành công!');
        setEditUserModal(null);
        // Refresh users
        const fetchRes = await fetch('http://localhost:8900/api/accounts/users', { headers: { 'Authorization': `Bearer ${token}` } });
        if (fetchRes.ok) setUsers(await fetchRes.json());
      } else {
        alert('Lỗi cập nhật. Chắc chắn bạn đã khởi động lại User-Service backend!');
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('CẢNH BÁO: Xóa vĩnh viễn tài khoản này? Toàn bộ đơn hàng liên quan có thể bị ảnh hưởng!')) return;
    const token = localStorage.getItem('admin_auth_token');
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Đã xóa tài khoản thành công!');
        // Refresh users
        const fetchRes = await fetch('http://localhost:8900/api/accounts/users', { headers: { 'Authorization': `Bearer ${token}` } });
        if (fetchRes.ok) setUsers(await fetchRes.json());
      } else {
        alert('Lỗi xóa tài khoản. Chắc chắn bạn đã khởi động lại User-Service backend!');
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="admin-container">
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="feature-glass-card admin-modal-card" style={{ width: '650px', maxHeight: '85vh', overflowY: 'auto', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{newProduct.id ? 'Sửa Siêu Phẩm' : 'Thêm Siêu Phẩm'}</h3>
              <button type="button" onClick={() => {setShowAddModal(false); setNewProduct({ productName: '', category: '', price: '', availability: '', discription: 'Sản phẩm cao cấp', color: '', capacity: '', variantType: 'Cấu hình', imageUrl: '' })}} style={{ background: 'rgba(0,0,0,0.05)', border: 'none', color: 'var(--text-main)', cursor: 'pointer', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '15px', paddingBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Tên sản phẩm</label>
                <input placeholder="VD: iPhone 15 Pro Max" value={newProduct.productName} onChange={e => setNewProduct({...newProduct, productName: e.target.value})} required style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Chọn danh mục</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  {['Smartphones', 'Laptops', 'Accessories', 'Smartwatches', 'Tablets'].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewProduct({...newProduct, category: cat})}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '100px',
                        border: newProduct.category === cat ? '1px solid var(--aurora-cyan)' : '1px solid var(--glass-border)',
                        background: newProduct.category === cat ? 'rgba(45, 212, 191, 0.1)' : 'rgba(0,0,0,0.03)',
                        color: newProduct.category === cat ? 'var(--aurora-cyan)' : 'var(--text-dim)',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: newProduct.category === cat ? 600 : 400,
                        transition: 'all 0.2s'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                  <input placeholder="Hoặc nhập khác..." value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} required style={{ flex: 1, minWidth: '150px', padding: '8px 16px', background: 'rgba(0,0,0,0.02)', border: '1px dashed var(--glass-border)', borderRadius: '100px', color: 'var(--text-main)', outline: 'none', fontSize: '13px' }} />
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Giá bán (VNĐ)</label>
                  <input type="number" placeholder="25990000" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Màu sắc</label>
                  <input placeholder="VD: Titan" value={newProduct.color} onChange={e => setNewProduct({...newProduct, color: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Phân loại biến thể</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select value={newProduct.variantType || 'Cấu hình'} onChange={e => setNewProduct({...newProduct, variantType: e.target.value})} style={{ padding: '12px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none', width: '100px', flexShrink: 0 }}>
                      <option value="Cấu hình" style={{ color: '#000' }}>Cấu hình</option>
                      <option value="GPU" style={{ color: '#000' }}>GPU</option>
                      <option value="RAM" style={{ color: '#000' }}>RAM</option>
                      <option value="Kích thước" style={{ color: '#000' }}>Kích thước</option>
                      <option value="Phiên bản" style={{ color: '#000' }}>Phiên bản</option>
                    </select>
                    <input placeholder="VD: 256GB, 10 Core..." value={newProduct.capacity} onChange={e => setNewProduct({...newProduct, capacity: e.target.value})} style={{ flex: 1, minWidth: 0, padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Số lượng tồn kho</label>
                  <input type="number" placeholder="100" value={newProduct.availability} onChange={e => setNewProduct({...newProduct, availability: e.target.value})} required style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-dim)', paddingLeft: '4px', textAlign: 'left' }}>Mô tả sản phẩm</label>
                  <input placeholder="Nhập thông số kỹ thuật..." value={newProduct.discription} onChange={e => setNewProduct({...newProduct, discription: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
              </div>
              
              <div style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px dashed var(--aurora-cyan)', borderRadius: '12px', marginTop: '4px', textAlign: 'center' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-dim)' }}>Upload Ảnh Sản Phẩm</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ width: '100%', color: 'var(--text-main)', fontSize: '13px' }} />
                {newProduct.imageUrl && (
                  <img src={newProduct.imageUrl} alt="Preview" style={{ width: '100%', height: '120px', objectFit: 'contain', borderRadius: '8px', marginTop: '12px' }} />
                )}
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '14px', marginTop: '8px', flexShrink: 0 }}>{newProduct.id ? 'Cập nhật' : 'Lưu vào kho'}</button>
            </form>
          </div>
        </div>
      )}

      <aside className="admin-sidebar">
        <div className="admin-profile">
          <div className="admin-avatar">AD</div>
          <div>
            <h4 style={{ fontSize: '18px', marginBottom: '4px' }}>Quản trị viên</h4>
            <div style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>● Online Secure</div>
          </div>
        </div>
        <nav>
          <button className={`admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <LayoutDashboard size={20} /> Tổng quan
          </button>
          <button className={`admin-nav-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
            <Package size={20} /> Quản lý sản phẩm
          </button>
          <button className={`admin-nav-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <Users size={20} /> Khách hàng
          </button>
          <button className={`admin-nav-btn ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
            <Briefcase size={20} /> Danh mục
          </button>
          <button className={`admin-nav-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
            <ShoppingCart size={20} /> Đơn hàng mới
          </button>
        </nav>
        
        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
          <button className="admin-nav-btn" onClick={handleLogout} style={{ color: '#ef4444' }}>
            <LogOut size={20} /> Đăng xuất
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {activeTab === 'overview' ? (
          <>
            <div className="admin-header">
              <div>
                <h2 style={{ fontSize: '36px', marginBottom: '8px' }}>Bảng Điều Khiển</h2>
                <p style={{ color: 'var(--text-dim)' }}>Hệ thống Microservices đang hoạt động ổn định.</p>
              </div>
            </div>
            <div className="admin-stats-grid">
              <div className="stat-glass-card">
                <div className="stat-title">TỔNG DOANH THU</div>
                <div className="stat-value" style={{ color: 'var(--aurora-cyan)' }}>{new Intl.NumberFormat('vi-VN').format(adminOrders.reduce((sum, o) => sum + (o.total || 0), 0))} đ</div>
                <div className="stat-trend trend-up">Từ {adminOrders.length} đơn hàng</div>
              </div>
              <div className="stat-glass-card">
                <div className="stat-title">TỔNG KHÁCH HÀNG</div>
                <div className="stat-value" style={{ color: 'var(--aurora-purple)' }}>{users.length}</div>
                <div className="stat-trend trend-up">Thành viên đăng ký</div>
              </div>
              <div className="stat-glass-card">
                <div className="stat-title">SẢN PHẨM TRONG KHO</div>
                <div className="stat-value" style={{ color: 'var(--aurora-pink)' }}>{products.length}</div>
                <div className="stat-trend trend-up">Mặt hàng kinh doanh</div>
              </div>
            </div>

            <div style={{ marginTop: '40px', background: 'var(--glass-bg)', backdropFilter: 'var(--blur)', border: '1px solid var(--glass-border)', borderRadius: '24px', padding: '30px' }}>
              <h3 style={{ marginBottom: '24px', fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px' }}><ShoppingCart size={24} style={{ color: 'var(--aurora-cyan)' }} /> Đơn hàng gần đây</h3>
              {adminOrders.length > 0 ? (
                <div className="glass-table-wrapper">
                  <table className="glass-table">
                    <thead>
                      <tr>
                        <th>Mã Đơn</th>
                        <th>Khách Hàng</th>
                        <th>Ngày Đặt</th>
                        <th>Tổng Tiền</th>
                        <th style={{ textAlign: 'right' }}>Trạng Thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminOrders.slice().reverse().slice(0, 5).map(order => (
                        <tr key={order.id} style={{ cursor: 'pointer', transition: 'background 0.2s' }} onClick={() => { setActiveTab('orders'); }}>
                          <td style={{ fontWeight: 600 }}>#{order.id}</td>
                          <td>{order.user?.userName || 'Khách Vãng Lai'}</td>
                          <td>{order.orderedDate}</td>
                          <td style={{ fontWeight: 700, color: 'var(--aurora-cyan)' }}>{new Intl.NumberFormat('vi-VN').format(order.total)}đ</td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="status-badge" style={{
                              background: order.status === 'ĐÃ THANH TOÁN' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                              color: order.status === 'ĐÃ THANH TOÁN' ? '#10b981' : '#f59e0b',
                              padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: 700, display: 'inline-block'
                            }}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                  <ShoppingCart size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                  <p>Hệ thống chưa ghi nhận đơn hàng nào.</p>
                </div>
              )}
            </div>
          </>
        ) : activeTab === 'products' ? (
          <>
            <div className="admin-header">
              <div>
                <h2 style={{ fontSize: '36px', marginBottom: '8px' }}>Kho Hàng</h2>
                <p style={{ color: 'var(--text-dim)' }}>Quản lý sản phẩm thời gian thực.</p>
              </div>
              <button className="btn-primary" onClick={() => setShowAddModal(true)} style={{ padding: '12px 24px' }}><span>+ Thêm Sản Phẩm</span></button>
            </div>
            
            <div className="glass-table-wrapper">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Mã SP</th>
                    <th>Tên Sản Phẩm</th>
                    <th>Danh Mục</th>
                    <th>Giá Bán</th>
                    <th>Tồn Kho</th>
                    <th style={{ textAlign: 'right' }}>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(
                    products.reduce((acc, p) => {
                      if (!acc[p.productName]) acc[p.productName] = [];
                      acc[p.productName].push(p);
                      return acc;
                    }, {})
                  ).map(([name, group]) => (
                    <React.Fragment key={name}>
                      <tr style={{ background: 'rgba(0,0,0,0.03)' }}>
                        <td colSpan="6" style={{ fontWeight: 800, fontSize: '16px', color: 'var(--aurora-cyan)', paddingTop: '20px', paddingBottom: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Package size={20} />
                            {name} 
                            <span style={{ fontSize: '13px', color: 'var(--text-dim)', fontWeight: 500, background: 'rgba(0,0,0,0.05)', padding: '4px 10px', borderRadius: '100px' }}>
                              Tổng tồn kho: {group.reduce((sum, p) => sum + p.availability, 0)} máy ({group.length} cấu hình)
                            </span>
                          </div>
                        </td>
                      </tr>
                      {group.map(p => {
                         let color = ''; let capacity = '';
                         const match = (p.discription || '').match(/^\[(.*?)\]\n/);
                         if (match) {
                           const specs = match[1].split(' | ');
                           specs.forEach(s => {
                             if (s.startsWith('Màu: ')) color = s.replace('Màu: ', '').trim();
                             if (s.startsWith('Cấu hình: ')) capacity = s.replace('Cấu hình: ', '').trim();
                           });
                         }
                         const variantName = [capacity, color].filter(Boolean).join(' - ') || 'Bản tiêu chuẩn';
                         
                         return (
                          <tr key={p.id}>
                            <td style={{ color: 'var(--text-dim)', paddingLeft: '40px' }}>#{p.id}</td>
                            <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>↳ {variantName}</td>
                            <td>{p.category}</td>
                            <td style={{ color: 'var(--aurora-purple)', fontWeight: 700 }}>{Number(p.price).toLocaleString()}đ</td>
                            <td>
                              <span style={{ padding: '6px 14px', background: p.availability > 20 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: p.availability > 20 ? '#10b981' : '#ef4444', borderRadius: '100px', fontSize: '13px', fontWeight: 700 }}>
                                {p.availability || 0} máy
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button className="action-btn edit" onClick={() => { 
                                 let vType = 'Cấu hình'; let vCap = ''; let vCol = '';
                                 let rawDesc = p.discription || '';
                                 const match = rawDesc.match(/^\[(.*?)\]\n([\s\S]*)$/);
                                 if (match) {
                                   rawDesc = match[2];
                                   const specs = match[1].split(' | ');
                                   specs.forEach(s => {
                                     if (s.startsWith('Màu: ')) vCol = s.replace('Màu: ', '').trim();
                                     else {
                                       const [k, ...v] = s.split(': ');
                                       if (k && v.length) {
                                         vType = k.trim();
                                         vCap = v.join(': ').trim();
                                       }
                                     }
                                   });
                                 }
                                 setNewProduct({...p, discription: rawDesc, color: vCol, capacity: vCap, variantType: vType}); 
                                 setShowAddModal(true); 
                              }}><Edit2 size={18} /></button>
                              <button className="action-btn delete" onClick={() => handleDeleteProduct(p.id)}><Trash2 size={18} /></button>
                            </td>
                          </tr>
                         );
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : activeTab === 'categories' ? (
          <>
            <div className="admin-header">
              <div>
                <h2 style={{ fontSize: '36px', marginBottom: '8px' }}>Danh Mục</h2>
                <p style={{ color: 'var(--text-dim)' }}>Phân loại sản phẩm (Tự động đồng bộ với Giao diện Người dùng).</p>
              </div>
              <button className="btn-primary" onClick={handleAddCategory} style={{ padding: '12px 24px' }}>
                <span>+ Thêm Danh Mục</span>
              </button>
            </div>
            <div className="glass-table-wrapper">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Tên Danh Mục</th>
                    <th>Số Lượng Sản Phẩm</th>
                    <th>Trạng Thái</th>
                    <th style={{ textAlign: 'right' }}>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {[...new Set([...customCategories, ...products.map(p => p.category)])].filter(Boolean).map(cat => {
                    const count = products.filter(p => p.category === cat).length;
                    return (
                      <tr key={cat}>
                        <td style={{ fontWeight: 600, color: 'var(--aurora-cyan)' }}>{cat}</td>
                        <td>{count} sản phẩm</td>
                        <td>
                          <span style={{ padding: '6px 14px', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '100px', fontSize: '13px', fontWeight: 700 }}>
                            Đang hoạt động
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="action-btn edit" onClick={() => handleEditCategory(cat)}><Edit2 size={18} /></button>
                          <button className="action-btn delete" onClick={() => handleDeleteCategory(cat)}><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : activeTab === 'users' ? (
          <>
            <div className="admin-header">
              <div>
                <h2 style={{ fontSize: '36px', marginBottom: '8px' }}>Khách Hàng</h2>
                <p style={{ color: 'var(--text-dim)' }}>Danh sách tài khoản hệ thống.</p>
              </div>
              <button className="btn-primary" onClick={handleAddUser} style={{ padding: '12px 24px' }}>
                <span>+ Thêm Khách Hàng</span>
              </button>
            </div>
            <div className="glass-table-wrapper">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Mã KH</th>
                    <th>Tên Tài Khoản</th>
                    <th>Vai Trò</th>
                    <th>Trạng Thái</th>
                    <th style={{ textAlign: 'right' }}>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ color: 'var(--text-dim)' }}>#{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.userName}</td>
                      <td><span style={{ color: (u.role?.roleName || 'USER').includes('ADMIN') ? 'var(--aurora-purple)' : 'var(--aurora-cyan)' }}>{u.role?.roleName || 'ROLE_USER'}</span></td>
                      <td>
                        <span style={{ padding: '6px 14px', background: u.active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: u.active ? '#10b981' : '#ef4444', borderRadius: '100px', fontSize: '13px', fontWeight: 700 }}>
                          {u.active ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="action-btn edit" onClick={() => handleEditUser(u)}><Edit2 size={18} /></button>
                        <button className="action-btn delete" onClick={() => handleDeleteUser(u.id)}><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : activeTab === 'orders' ? (
          <>
            <div className="admin-header">
              <div>
                <h2 style={{ fontSize: '36px', marginBottom: '8px' }}>Đơn hàng mới</h2>
                <p style={{ color: 'var(--text-dim)' }}>Theo dõi và quản lý tất cả đơn hàng trên hệ thống.</p>
              </div>
            </div>
            
            <div className="glass-table-wrapper">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Mã Đơn</th>
                    <th>Thời Gian Đặt</th>
                    <th>Trạng Thái</th>
                    <th>PT Thanh Toán</th>
                    <th>Thành Tiền</th>
                    <th>Khách Hàng (Mã ID)</th>
                    <th style={{ textAlign: 'right' }}>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {adminOrders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 600 }}>#{o.id}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div>{o.orderedDate}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
                          {o.orderedTime ? o.orderedTime.substring(0,8) : '--:--:--'}
                        </div>
                      </td>
                      <td>
                        <span style={{ padding: '6px 14px', background: o.status === 'PAYMENT_EXPECTED' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: o.status === 'PAYMENT_EXPECTED' ? '#fbbf24' : '#10b981', borderRadius: '100px', fontSize: '13px', fontWeight: 700 }}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        {o.paymentMethod ? (
                          <span style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.05)', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
                            {o.paymentMethod}
                          </span>
                        ) : '-'}
                      </td>
                      <td style={{ color: 'var(--aurora-purple)', fontWeight: 600 }}>{o.total?.toLocaleString()}đ</td>
                      <td style={{ color: 'var(--text-dim)' }}>
                        ID: {o.user?.id} (Username: {o.user?.userName || 'N/A'})
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button className="action-btn" onClick={() => setSelectedAdminOrder(o)} style={{ background: 'rgba(0,0,0,0.05)', border: 'none', color: 'var(--text-main)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, marginRight: '8px' }}>
                          Chi tiết
                        </button>
                        <button className="action-btn edit" onClick={() => handleEditOrder(o)} style={{ marginRight: '8px' }}><Edit2 size={18} /></button>
                        <button className="action-btn delete" onClick={() => handleDeleteOrder(o.id)}><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                  {adminOrders.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                        Không có đơn hàng nào
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {selectedAdminOrder && (
              <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
                <div className="feature-glass-card admin-modal-card" style={{ width: '700px', maxHeight: '85vh', overflowY: 'auto', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '15px', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '24px', margin: 0 }}>Chi tiết Đơn hàng #{selectedAdminOrder.id}</h3>
                    <button onClick={() => setSelectedAdminOrder(null)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}><X size={24} /></button>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div style={{ background: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: 'var(--aurora-cyan)', marginBottom: '10px' }}>Thông tin Đặt hàng</h4>
                      <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Thời gian:</span> {selectedAdminOrder.orderedDate} {selectedAdminOrder.orderedTime ? selectedAdminOrder.orderedTime.substring(0,8) : ''}</p>
                      <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Trạng thái:</span> {selectedAdminOrder.status}</p>
                      <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Tổng tiền:</span> <strong style={{ color: 'var(--aurora-purple)' }}>{selectedAdminOrder.total?.toLocaleString()}đ</strong></p>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: 'var(--aurora-cyan)', marginBottom: '10px' }}>Khách hàng & Thanh toán</h4>
                      <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Tài khoản:</span> {selectedAdminOrder.user?.userName || 'N/A'}</p>
                      <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Phương thức:</span> <strong style={{ color: 'var(--text-main)' }}>{selectedAdminOrder.paymentMethod || 'Chưa thanh toán'}</strong></p>
                    </div>
                  </div>

                  <h4 style={{ marginBottom: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '10px' }}>Sản phẩm đã đặt</h4>
                  <div className="glass-table-wrapper" style={{ margin: 0, padding: 0, border: 'none', background: 'transparent' }}>
                    <table className="glass-table" style={{ width: '100%', fontSize: '14px' }}>
                      <thead>
                        <tr>
                          <th>Sản phẩm</th>
                          <th>Đơn giá</th>
                          <th style={{ textAlign: 'center' }}>SL</th>
                          <th style={{ textAlign: 'right' }}>Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedAdminOrder.items?.map((item, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{item.product?.productName}</td>
                            <td style={{ color: 'var(--text-dim)' }}>{item.product?.price?.toLocaleString()}đ</td>
                            <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                            <td style={{ textAlign: 'right', fontWeight: 600 }}>{item.subTotal?.toLocaleString()}đ</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn-secondary" onClick={() => setSelectedAdminOrder(null)} style={{ padding: '10px 24px' }}>Đóng</button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ textAlign: 'center', paddingTop: '100px' }}>
            <Briefcase size={64} style={{ opacity: 0.2, marginBottom: 24 }} />
            <h3>Module đang hoàn thiện...</h3>
            <p style={{ color: 'var(--text-dim)' }}>Tính năng này sẽ được ra mắt trong phiên bản sau.</p>
          </div>
        )}

        {editUserModal && (
          <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
            <div className="feature-glass-card admin-modal-card" style={{ width: '450px', padding: '30px', textAlign: 'left', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '24px', margin: 0, color: 'var(--text-main)' }}>Chỉnh sửa Tài khoản</h3>
                <button onClick={() => setEditUserModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}><X size={24} /></button>
              </div>
              <form onSubmit={submitEditUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Tên tài khoản</label>
                  <input type="text" value={editUserModal.userName} onChange={e => setEditUserModal({...editUserModal, userName: e.target.value})} required style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu mới (bỏ trống nếu không đổi)</label>
                  <input type="password" value={editUserModal.newPassword} onChange={e => setEditUserModal({...editUserModal, newPassword: e.target.value})} placeholder="••••••••" style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Vai trò</label>
                    <select value={editUserModal.roleName} onChange={e => setEditUserModal({...editUserModal, roleName: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }}>
                      <option value="ROLE_USER">Khách hàng (User)</option>
                      <option value="ROLE_ADMIN">Quản trị viên (Admin)</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Trạng thái</label>
                    <select value={editUserModal.activeStatus ? 'true' : 'false'} onChange={e => setEditUserModal({...editUserModal, activeStatus: e.target.value === 'true'})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }}>
                      <option value="true">Đang hoạt động</option>
                      <option value="false">Đã khóa</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button type="button" onClick={() => setEditUserModal(null)} className="btn-secondary" style={{ flex: 1, padding: '12px' }}>Hủy</button>
                  <button type="submit" className="btn-primary" style={{ flex: 1, padding: '12px' }}>Lưu thay đổi</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const requestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/password-reset/request?email=${encodeURIComponent(email)}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setStep(2);
      } else {
        setError(data.message || 'Lỗi gửi yêu cầu.');
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ.');
    }
    setLoading(false);
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/password-reset/verify?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}&newPassword=${encodeURIComponent(newPassword)}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setMessage('Đổi mật khẩu thành công! Chuyển hướng đến đăng nhập...');
        setTimeout(() => window.location.href = '/login', 2000);
      } else {
        setError(data.message || 'Lỗi xác minh OTP.');
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ.');
    }
    setLoading(false);
  };

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div className="logo-icon-wrapper" style={{ margin: '0 auto 16px' }}>
            <div className="logo-icon-glow"></div>
            <Key size={48} color="var(--aurora-cyan)" style={{ position: 'relative', zIndex: 1 }} />
          </div>
          <h2 style={{ fontSize: '28px' }}>Khôi phục mật khẩu</h2>
          <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>{step === 1 ? 'Nhập email để nhận mã OTP' : 'Nhập mã OTP và mật khẩu mới'}</p>
        </div>

        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{error}</div>}
        {message && <div style={{ background: 'rgba(45, 212, 191, 0.1)', color: 'var(--aurora-cyan)', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{message}</div>}

        {step === 1 ? (
          <form onSubmit={requestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Email đã đăng ký</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="your-email@example.com" />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '16px', display: 'flex', justifyContent: 'center' }}>
              {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mã OTP (6 số)</label>
              <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none', letterSpacing: '4px', textAlign: 'center', fontSize: '18px' }} placeholder="------" maxLength={6} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu mới</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="••••••••" />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '16px', display: 'flex', justifyContent: 'center' }}>
              {loading ? 'Đang xử lý...' : 'Xác nhận đổi mật khẩu'}
            </button>
          </form>
        )}
        
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px' }}>
          <Link to="/login" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>Quay lại đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('http://localhost:8900/api/accounts/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        const profileRes = await fetch(`http://localhost:8900/api/accounts/users?name=${encodeURIComponent(username.trim())}`, {
          headers: { 'Authorization': `Bearer ${data.accessToken}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          const roleName = profileData.role?.roleName || '';
          if (roleName === 'ADMIN' || roleName === 'ROLE_ADMIN') {
            setError('Đang chuyển hướng đến Cổng Quản Trị...');
            setTimeout(() => {
              window.location.href = '/admin/login';
            }, 1000);
            return;
          }
        }
        localStorage.setItem('auth_token', data.accessToken);
        localStorage.setItem('username', username.trim());
        window.location.href = '/profile';
      } else {
        setError(data.message || 'Đăng nhập thất bại. Kiểm tra lại thông tin.');
      }
    } catch (err) {
      console.error(err);
      setError('Lỗi kết nối đến máy chủ. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div className="logo-icon-wrapper" style={{ margin: '0 auto 16px' }}>
            <div className="logo-icon-glow"></div>
            <Hexagon size={48} color="var(--aurora-cyan)" style={{ position: 'relative', zIndex: 1 }} />
          </div>
          <h2 style={{ fontSize: '28px' }}>Chào mừng trở lại</h2>
          <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Đăng nhập vào hệ thống Microservices</p>
        </div>

        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{error}</div>}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Tài khoản</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin" 
              required
              style={{
                width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', 
                border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              required
              style={{
                width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', 
                border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
              }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
            {loading ? <span className="loader" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span> : <span>Đăng nhập</span>}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-dim)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div>Chưa có tài khoản? <Link to="/register" style={{ color: 'var(--aurora-cyan)', textDecoration: 'none', fontWeight: 600 }}>Đăng ký ngay</Link></div>
          <div>Quên mật khẩu? <Link to="/forgot-password" style={{ color: 'var(--aurora-purple)', textDecoration: 'none', fontWeight: 600 }}>Khôi phục ngay</Link></div>
        </div>
      </div>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

const AdminLoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('http://localhost:8900/api/accounts/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        const profileRes = await fetch(`http://localhost:8900/api/accounts/users?name=${encodeURIComponent(username.trim())}`, {
          headers: { 'Authorization': `Bearer ${data.accessToken}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          const roleName = profileData.role?.roleName || '';
          if (roleName !== 'ADMIN' && roleName !== 'ROLE_ADMIN') {
            setError('Truy cập từ chối! Tài khoản không có quyền Quản trị viên.');
            setLoading(false);
            return;
          }
        } else {
          setError('Không thể xác thực quyền truy cập.');
          setLoading(false);
          return;
        }
        localStorage.setItem('admin_auth_token', data.accessToken);
        localStorage.setItem('admin_username', username.trim());
        window.location.href = '/admin';
      } else {
        setError(data.message || 'Đăng nhập thất bại. Kiểm tra lại thông tin.');
      }
    } catch (err) {
      console.error(err);
      setError('Lỗi kết nối đến máy chủ. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--bg-dark)' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px', border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 0 40px rgba(139, 92, 246, 0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div className="logo-icon-wrapper" style={{ margin: '0 auto 16px', background: 'rgba(139, 92, 246, 0.1)' }}>
            <div className="logo-icon-glow" style={{ background: 'var(--aurora-purple)' }}></div>
            <ShieldCheck size={48} color="var(--aurora-purple)" style={{ position: 'relative', zIndex: 1 }} />
          </div>
          <h2 style={{ fontSize: '28px' }}>Cổng Quản Trị</h2>
          <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Dành riêng cho nhân sự cấp cao</p>
        </div>

        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{error}</div>}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Tài khoản Admin</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin" 
              required
              style={{
                width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', 
                border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              required
              style={{
                width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', 
                border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
              }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', marginTop: '10px', display: 'flex', justifyContent: 'center', background: 'linear-gradient(135deg, var(--aurora-purple) 0%, #d946ef 100%)', boxShadow: '0 10px 20px rgba(139, 92, 246, 0.3)' }}>
            {loading ? <span className="loader" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span> : <span>Đăng nhập Quản Trị</span>}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-dim)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Admin should just know their password */}
        </div>
      </div>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

const AdminRegisterPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const payload = {
        userName: username,
        userPassword: password,
        active: 1,
        role: { id: 1, roleName: 'ROLE_ADMIN' }
      };

      const res = await fetch('http://localhost:8900/api/accounts/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setSuccess('Đăng ký Admin thành công! Vui lòng đăng nhập.');
        setUsername('');
        setPassword('');
      } else {
        setError('Đăng ký thất bại. Tài khoản có thể đã tồn tại.');
      }
    } catch (err) {
      console.error(err);
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--bg-dark)' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <ShieldCheck size={48} color="var(--aurora-purple)" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '28px' }}>Đăng ký Admin</h2>
        </div>
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>{error}</div>}
        {success && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>{success}</div>}
        
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Tên tài khoản (Email)" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mật khẩu" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <button type="submit" className="btn-primary" style={{ padding: '16px', background: 'var(--aurora-purple)' }}>{loading ? 'Đang xử lý...' : 'Đăng ký ngay'}</button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px' }}>
          Đã có tài khoản? <Link to="/admin/login" style={{ color: 'var(--aurora-cyan)' }}>Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

const AdminChangePasswordPage = () => {
  const [username, setUsername] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const loginRes = await fetch('http://localhost:8900/api/accounts/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: oldPassword })
      });
      
      if (!loginRes.ok) {
        setIsError(true);
        setMessage('Tài khoản hoặc mật khẩu cũ không đúng.');
        setLoading(false);
        return;
      }
      
      const loginData = await loginRes.json();
      
      const userRes = await fetch(`http://localhost:8900/api/accounts/users?name=${encodeURIComponent(username.trim())}`, {
        headers: { 'Authorization': `Bearer ${loginData.accessToken}` }
      });
      
      if (!userRes.ok) {
        setIsError(true);
        setMessage('Lỗi khi lấy thông tin người dùng.');
        setLoading(false);
        return;
      }
      
      const user = await userRes.json();
      const updatedUser = { ...user, userPassword: newPassword };
      
      const updateRes = await fetch('http://localhost:8900/api/accounts/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
      
      if (updateRes.ok) {
        setIsError(false);
        setMessage('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
        setOldPassword('');
        setNewPassword('');
      } else {
        setIsError(true);
        setMessage('Có lỗi xảy ra khi cập nhật mật khẩu.');
      }
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Lỗi kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--bg-dark)' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <ShieldCheck size={48} color="var(--aurora-purple)" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '28px' }}>Đổi Mật Khẩu Admin</h2>
        </div>
        
        {message && <div style={{ background: isError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: isError ? '#ef4444' : '#10b981', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>{message}</div>}
        
        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Tài khoản Admin" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} placeholder="Mật khẩu CŨ" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Mật khẩu MỚI" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <button type="submit" className="btn-primary" style={{ padding: '16px', background: 'var(--aurora-purple)' }}>{loading ? 'Đang xử lý...' : 'Xác nhận Đổi'}</button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px' }}>
          <Link to="/admin/login" style={{ color: 'var(--text-dim)' }}>Quay lại Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Mật khẩu nhập lại không khớp!');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const payload = {
        userName: username.trim(),
        userPassword: password,
        active: 1,
        role: { id: 2, roleName: 'ROLE_USER' },
        userDetails: {
          firstName: username.trim(),
          lastName: '',
          email: email.trim(),
          phoneNumber: ''
        }
      };

      const res = await fetch('http://localhost:8900/api/accounts/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setSuccess('Đăng ký thành công! Vui lòng đăng nhập.');
        setTimeout(() => window.location.href = '/login', 2000);
      } else {
        setError('Đăng ký thất bại. Tên đăng nhập hoặc Email có thể đã tồn tại.');
      }
    } catch (err) {
      console.error(err);
      setError('Lỗi kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '28px' }}>Tạo tài khoản</h2>
          <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Gia nhập thế giới công nghệ tương lai</p>
        </div>

        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{error}</div>}
        {success && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '14px' }}>{success}</div>}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="ví dụ: abc@gmail.com" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Tên đăng nhập</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="Tên hiển thị ngắn gọn" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="••••••••" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Nhập lại mật khẩu</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
            {loading ? <span className="loader" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span> : <span>Đăng ký</span>}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-dim)' }}>
          Đã có tài khoản? <Link to="/login" style={{ color: 'var(--aurora-cyan)', textDecoration: 'none', fontWeight: 600 }}>Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

const ChangePasswordPage = () => {
  const [username, setUsername] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const loginRes = await fetch('http://localhost:8900/api/accounts/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: oldPassword })
      });
      
      if (!loginRes.ok) {
        setIsError(true);
        setMessage('Tài khoản hoặc mật khẩu cũ không đúng.');
        setLoading(false);
        return;
      }
      
      const loginData = await loginRes.json();
      
      const userRes = await fetch(`http://localhost:8900/api/accounts/users?name=${encodeURIComponent(username.trim())}`, {
        headers: { 'Authorization': `Bearer ${loginData.accessToken}` }
      });
      
      if (!userRes.ok) {
        setIsError(true);
        setMessage('Lỗi khi lấy thông tin người dùng.');
        setLoading(false);
        return;
      }
      
      const user = await userRes.json();
      const updatedUser = { ...user, userPassword: newPassword };
      
      const updateRes = await fetch('http://localhost:8900/api/accounts/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
      
      if (updateRes.ok) {
        setIsError(false);
        setMessage('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
        setOldPassword('');
        setNewPassword('');
      } else {
        setIsError(true);
        setMessage('Có lỗi xảy ra khi cập nhật mật khẩu.');
      }
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMessage('Lỗi kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="feature-glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div className="logo-icon-wrapper" style={{ margin: '0 auto 16px' }}>
            <div className="logo-icon-glow"></div>
            <Hexagon size={48} color="var(--aurora-cyan)" style={{ position: 'relative', zIndex: 1 }} />
          </div>
          <h2 style={{ fontSize: '28px' }}>Đổi Mật Khẩu</h2>
        </div>
        
        {message && <div style={{ background: isError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: isError ? '#ef4444' : '#10b981', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>{message}</div>}
        
        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Tài khoản (Email)" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} placeholder="Mật khẩu CŨ" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Mật khẩu MỚI" required style={{ padding: '14px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)' }} />
          <button type="submit" className="btn-primary" style={{ padding: '16px' }}>{loading ? 'Đang xử lý...' : 'Xác nhận Đổi'}</button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px' }}>
          <Link to="/login" style={{ color: 'var(--text-dim)' }}>Quay lại Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [securityForm, setSecurityForm] = useState({ email: '', newPassword: '' });
  const [updatingSecurity, setUpdatingSecurity] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('username');
    window.location.href = '/login';
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('auth_token');
      const username = localStorage.getItem('username');
      if (!token) {
        window.location.href = '/login';
        return;
      }
      
      try {
        const res = await fetch(`http://localhost:8900/api/accounts/users?name=${username}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          
          const orderRes = await fetch(`http://localhost:8900/api/shop/order/user/${data.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (orderRes.ok) {
            const orderData = await orderRes.json();
            setOrderHistory(orderData || []);
          }

        } else if (res.status === 401 || res.status === 403) {
          handleLogout();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSecurityUpdate = async (e) => {
    e.preventDefault();
    setUpdatingSecurity(true);
    try {
      const token = localStorage.getItem('auth_token');
      const updatedUser = { ...user };
      
      if (securityForm.email) {
        if (!updatedUser.userDetails) updatedUser.userDetails = {};
        updatedUser.userDetails.email = securityForm.email;
      }
      
      if (securityForm.newPassword) {
        updatedUser.userPassword = securityForm.newPassword;
      }
      
      const res = await fetch(`http://localhost:8900/api/accounts/users/${user.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedUser)
      });
      
      if (res.ok) {
        if(window.showToast) window.showToast('Cập nhật bảo mật thành công!', 'success');
        else alert('Cập nhật bảo mật thành công!');
        setUser(updatedUser);
        setShowSecurityModal(false);
      } else {
        alert('Có lỗi xảy ra khi cập nhật.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingSecurity(false);
    }
  };

  if (loading) return <div style={{ paddingTop: '150px', textAlign: 'center' }}><span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--aurora-cyan)', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span></div>;

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '80px', background: 'var(--background)' }}>
      <div className="section-header">
        <h2>Hồ Sơ <span>Cá Nhân</span></h2>
        <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Quản lý thông tin và theo dõi đơn hàng của bạn</p>
      </div>
      
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gridAutoFlow: 'dense', gap: '30px', padding: '0 20px' }}>
        
        {/* Left Column: Profile & Security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', gridColumn: '1 / 2' }}>
          {/* Profile Card */}
          <div className="feature-glass-card" style={{ padding: '30px', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
            <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'var(--aurora-cyan)', filter: 'blur(100px)', opacity: 0.15, zIndex: 0 }}></div>
            
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '120px', height: '120px', background: 'linear-gradient(135deg, var(--aurora-blue), var(--aurora-purple))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', fontWeight: 700, color: '#fff', boxShadow: '0 15px 35px rgba(0,0,0,0.2)', border: '4px solid rgba(255,255,255,0.1)', marginBottom: '20px' }}>
                {user?.userName ? user.userName.charAt(0).toUpperCase() : 'U'}
              </div>
              
              <h3 style={{ fontSize: '24px', marginBottom: '4px', color: 'var(--text-main)' }}>{user?.userName || 'Chưa rõ'}</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '15px', marginBottom: '20px' }}>{user?.userDetails?.email || 'Chưa cập nhật email'}</p>
              
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '30px' }}>
                <span style={{ padding: '6px 16px', background: 'rgba(45, 212, 191, 0.1)', color: 'var(--aurora-cyan)', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                  Vai trò: {(user?.role?.roleName === 'ADMIN' || user?.role?.roleName === 'ROLE_ADMIN') ? 'Quản Trị' : 'Khách Hàng'}
                </span>
                <span style={{ padding: '6px 16px', background: user?.active === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: user?.active === 1 ? '#10b981' : '#ef4444', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                  {user?.active === 1 ? 'Hoạt động' : 'Đã khóa'}
                </span>
              </div>

              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(user?.role?.roleName === 'ADMIN' || user?.role?.roleName === 'ROLE_ADMIN') ? (
                  <button onClick={() => window.location.href='/admin'} className="btn-primary" style={{ padding: '14px', width: '100%', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}>
                    <LayoutDashboard size={18} /> Đi đến Quản Trị
                  </button>
                ) : (
                  <button onClick={() => window.location.href='/catalog'} className="btn-primary" style={{ padding: '14px', width: '100%', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}>
                    <ShoppingCart size={18} /> Mua sắm ngay
                  </button>
                )}
                <button onClick={handleLogout} className="btn-secondary" style={{ padding: '14px', width: '100%', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)' }}>
                  <LogOut size={18} /> Đăng xuất
                </button>
              </div>
            </div>
          </div>

          {/* Security Card */}
          <div className="feature-glass-card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px' }}>
              <div style={{ background: 'rgba(45, 212, 191, 0.1)', padding: '8px', borderRadius: '10px', color: 'var(--aurora-cyan)' }}>
                <ShieldCheck size={20} />
              </div>
              Bảo mật tài khoản
            </h3>
            <p style={{ color: 'var(--text-dim)', marginBottom: '20px', fontSize: '14px', lineHeight: 1.5 }}>Tài khoản của bạn được mã hóa an toàn nhiều lớp.</p>
            <button onClick={() => {
              setSecurityForm({ email: user?.userDetails?.email || '', newPassword: '' });
              setShowSecurityModal(true);
            }} className="btn-primary" style={{ padding: '12px', width: '100%', fontSize: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'center' }}>
              Đổi Email / Mật khẩu
            </button>
          </div>
        </div>

        {/* Right Column: Order History */}
        <div className="feature-glass-card" style={{ padding: '30px', gridColumn: '2 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '16px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px' }}>
              <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '10px', borderRadius: '12px', color: 'var(--aurora-purple)' }}>
                <Package size={24} />
              </div>
              Lịch sử Đơn Hàng
            </h3>
            <span style={{ background: 'var(--text-main)', color: 'var(--bg-main)', padding: '4px 12px', borderRadius: '20px', fontSize: '14px', fontWeight: 600 }}>
              {orderHistory.length} Đơn
            </span>
          </div>
          
          {orderHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <Package size={64} style={{ opacity: 0.1, marginBottom: '20px' }} />
              <h4 style={{ fontSize: '20px', color: 'var(--text-main)', marginBottom: '8px' }}>Chưa có đơn hàng nào</h4>
              <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>Hãy thỏa sức mua sắm cùng RainForest nhé!</p>
              <button onClick={() => window.location.href='/catalog'} className="btn-primary" style={{ padding: '12px 30px' }}>
                Khám phá Cửa Hàng
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orderHistory.slice().reverse().map((o, idx) => (
                <div key={idx} style={{ background: 'rgba(0,0,0,0.02)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px', transition: 'all 0.3s ease' }}>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ShoppingCart size={28} style={{ color: 'var(--text-dim)' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)' }}>Đơn hàng #{o.id}</span>
                        <span style={{ padding: '4px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', background: o.status === 'PAYMENT_EXPECTED' ? 'rgba(251, 191, 36, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: o.status === 'PAYMENT_EXPECTED' ? '#d97706' : '#059669' }}>
                          {o.status === 'PAYMENT_EXPECTED' ? 'CHỜ THANH TOÁN' : o.status}
                        </span>
                      </div>
                      <div style={{ color: 'var(--text-dim)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span>📅 {o.orderedDate}</span>
                        {o.paymentMethod && <span>• 💳 {o.paymentMethod}</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '150px' }}>
                    <div style={{ fontSize: '14px', color: 'var(--text-dim)', marginBottom: '6px' }}>Tổng thanh toán</div>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--aurora-purple)' }}>{o.total?.toLocaleString()}đ</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showSecurityModal && (
        <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div className="feature-glass-card admin-modal-card" style={{ width: '450px', padding: '30px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck color="var(--aurora-cyan)" size={28} />
                Cập nhật bảo mật
              </h3>
              <button onClick={() => !updatingSecurity && setShowSecurityModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', opacity: updatingSecurity ? 0.5 : 1 }}>
                <X size={24} />
              </button>
            </div>
            
            <p style={{ color: 'var(--text-dim)', marginBottom: '24px', fontSize: '14px' }}>
              Bạn có thể cập nhật địa chỉ Email hoặc Mật khẩu mới tại đây.
            </p>

            <form onSubmit={handleSecurityUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Email mới</label>
                <input 
                  type="email" 
                  value={securityForm.email}
                  onChange={(e) => setSecurityForm({...securityForm, email: e.target.value})}
                  placeholder="Nhập email mới" 
                  style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Mật khẩu mới</label>
                <input 
                  type="password" 
                  value={securityForm.newPassword}
                  onChange={(e) => setSecurityForm({...securityForm, newPassword: e.target.value})}
                  placeholder="Để trống nếu không muốn đổi" 
                  style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none' }}
                />
              </div>

              <button type="submit" disabled={updatingSecurity} className="btn-primary" style={{ width: '100%', padding: '14px', marginTop: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {updatingSecurity ? 'Đang cập nhật...' : 'Xác nhận thay đổi'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// VNPay Result Page (Return URL from VNPAY Sandbox)
const VNPayResultPage = () => {
  const [status, setStatus] = useState('processing');
  const [vnpData, setVnpData] = useState({
    amount: '0', bankCode: 'N/A', bankTranNo: 'N/A', orderInfo: 'N/A', transactionNo: 'N/A', payDate: 'N/A'
  });
  const navigate = useNavigate();

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const vnp_ResponseCode = searchParams.get('vnp_ResponseCode');
    
    setVnpData({
      amount: searchParams.get('vnp_Amount') ? (parseInt(searchParams.get('vnp_Amount')) / 100).toLocaleString('vi-VN') : '0',
      bankCode: searchParams.get('vnp_BankCode') || 'N/A',
      bankTranNo: searchParams.get('vnp_BankTranNo') || 'N/A',
      orderInfo: searchParams.get('vnp_OrderInfo') || 'N/A',
      transactionNo: searchParams.get('vnp_TransactionNo') || 'N/A',
      payDate: searchParams.get('vnp_PayDate') || 'N/A'
    });

    if (vnp_ResponseCode === '00') {
      setStatus('success');
      const pendingOrders = JSON.parse(localStorage.getItem('vnpay_pending_orders') || '[]');
      const paymentEmail = localStorage.getItem('payment_email') || '';
      if (pendingOrders.length > 0) {
        const payOrders = async () => {
          for (const order of pendingOrders) {
            try {
              let url = `http://localhost:8900/api/shop/order/${order.id}/pay?method=VNPAY`;
              if (paymentEmail) {
                url += `&email=${encodeURIComponent(paymentEmail)}`;
              }
              await fetch(url, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
              });
            } catch(e) {}
          }
          localStorage.removeItem('vnpay_pending_orders');
          localStorage.removeItem('payment_email');
          if(window.showToast) window.showToast('Giao dịch VNPAY thành công!', 'success');
        };
        payOrders();
      }
    } else {
      setStatus('failed');
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', paddingTop: '80px', background: '#f8fafc' }}>
      <div style={{ background: '#fff', padding: '40px', width: '100%', maxWidth: '550px', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 20px 60px rgba(0,0,0,0.05)' }}>
        {status === 'processing' && (
           <div style={{ textAlign: 'center' }}>
             <span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--aurora-cyan)', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span>
             <h3 style={{ marginTop: '20px', color: 'var(--text-main)' }}>Đang xử lý kết quả...</h3>
           </div>
        )}
        
        {status === 'success' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div style={{ width: '80px', height: '80px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 16px', color: '#10b981' }}>
                <Check size={40} />
              </div>
              <h3 style={{ color: '#10b981', fontSize: '28px', margin: '0 0 8px 0' }}>Giao dịch thành công!</h3>
              <p style={{ color: '#64748b', margin: 0 }}>Cảm ơn bạn đã mua sắm tại RainForest</p>
            </div>
            
            <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px dashed #cbd5e1', marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b' }}>Số tiền thanh toán</span>
                <span style={{ fontWeight: 700, fontSize: '20px', color: '#0f172a' }}>{vnpData.amount} đ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}>Ngân hàng</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{vnpData.bankCode}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}>Mã GD Ngân hàng</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{vnpData.bankTranNo}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}>Mã GD VNPAY</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{vnpData.transactionNo}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}>Thời gian</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>
                  {vnpData.payDate ? vnpData.payDate.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$3/$2/$1 $4:$5:$6') : ''}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ color: '#64748b', fontSize: '14px', width: '30%' }}>Nội dung</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px', textAlign: 'right', flex: 1, wordBreak: 'break-word' }}>{vnpData.orderInfo}</span>
              </div>
            </div>

            <button onClick={() => navigate('/orders')} className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <ArrowLeft size={20} /> Quay về trang quản lý đơn hàng
            </button>
          </div>
        )}

        {status === 'failed' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 16px', color: '#ef4444' }}>
              <X size={40} />
            </div>
            <h3 style={{ color: '#ef4444', fontSize: '28px', margin: '0 0 8px 0' }}>Thanh toán thất bại!</h3>
            <p style={{ color: '#64748b', marginBottom: '30px' }}>Giao dịch đã bị hủy hoặc có lỗi xảy ra. Vui lòng thử lại.</p>
            <button onClick={() => navigate('/orders')} className="btn-secondary" style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <ArrowLeft size={20} /> Về trang quản lý đơn hàng
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


const OrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ name: '', phone: '', address: '', email: '', method: 'COD' });
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('auth_token');
      const username = localStorage.getItem('username');
      if (!token) {
        window.location.href = '/login';
        return;
      }
      
      try {
        const res = await fetch(`http://localhost:8900/api/accounts/users?name=${username}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const user = await res.json();
          const orderRes = await fetch(`http://localhost:8900/api/shop/order/user/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (orderRes.ok) {
            const orderData = await orderRes.json();
            setOrders(orderData || []);
          }
        } else {
          window.location.href = '/login';
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) return;
    const token = localStorage.getItem('auth_token');
    const username = localStorage.getItem('username');
    try {
      const profileRes = await fetch(`http://localhost:8900/api/accounts/users?name=${username}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileRes.ok) {
        const user = await profileRes.json();
        const res = await fetch(`http://localhost:8900/api/shop/order/${orderId}/user/${user.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setOrders(prev => prev.filter(o => o.id !== orderId));
          if(window.showToast) window.showToast('Hủy đơn hàng thành công!', 'success');
        } else {
          alert('Không thể hủy đơn hàng lúc này!');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayAll = () => {
    setShowPaymentModal(true);
  };

  const confirmPayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.name || !paymentForm.phone || !paymentForm.address) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    
    const unpaidOrders = orders.filter(o => o.status === 'PAYMENT_EXPECTED');
    if (unpaidOrders.length === 0) return;

    if (paymentForm.method === 'VNPAY') {
      const amount = unpaidOrders.reduce((sum, o) => sum + o.total, 0);
      setShowPaymentModal(false);
      try {
        const orderIds = unpaidOrders.map(o => o.id).join(',');
        localStorage.setItem('vnpay_pending_orders', JSON.stringify(unpaidOrders));
        if (paymentForm.email) {
          localStorage.setItem('payment_email', paymentForm.email);
        }
        
        const res = await fetch('http://localhost:3000/create-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: amount, orderId: Date.now(), orderInfo: 'Thanh toan don hang ' + orderIds })
        });
        const data = await res.json();
        if (data.success && data.url) {
          window.location.href = data.url;
        } else {
          alert('Lỗi tạo URL thanh toán VNPAY');
        }
      } catch (e) {
        console.error(e);
        alert('Lỗi kết nối tới máy chủ VNPAY cục bộ đang chạy ở cổng 3000.');
      }
      return;
    }

    setPaying(true);
    try {
      const unpaidOrders = orders.filter(o => o.status === 'PAYMENT_EXPECTED');
      for (const order of unpaidOrders) {
        let url = `http://localhost:8900/api/shop/order/${order.id}/pay?method=COD`;
        if (paymentForm.email) {
          url += `&email=${encodeURIComponent(paymentForm.email)}`;
        }
        await fetch(url, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        });
      }
      setOrders(orders.map(o => o.status === 'PAYMENT_EXPECTED' ? { ...o, status: 'ĐÃ THANH TOÁN' } : o));
      setShowPaymentModal(false);
      setPaymentForm({ name: '', phone: '', address: '', email: '', method: 'COD' });
      if(window.showToast) {
        window.showToast('Thanh toán thành công tất cả đơn hàng!', 'success');
      } else {
        alert('Thanh toán thành công tất cả đơn hàng!');
      }
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi thanh toán.');
    } finally {
      setPaying(false);
    }
  };

  const unpaidOrders = orders.filter(o => o.status === 'PAYMENT_EXPECTED');
  const hasUnpaidOrders = unpaidOrders.length > 0;

  if (loading) return <div style={{ paddingTop: '150px', textAlign: 'center' }}><span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--aurora-cyan)', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span></div>;

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '160px', maxWidth: '800px', margin: '0 auto' }}>
      <div className="section-header">
        <h2 style={{ margin: 0 }}><span>Thanh Toán Đơn Hàng</span></h2>
        <p style={{ color: 'var(--text-dim)', marginTop: '8px', marginBottom: '16px' }}>Vui lòng hoàn tất thanh toán các đơn hàng đang chờ</p>
        {hasUnpaidOrders && (
          <button onClick={handlePayAll} disabled={paying} className="btn-primary" style={{ padding: '12px 24px', fontSize: '16px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {paying ? 'Đang xử lý...' : 'Thanh Toán Tất Cả'}
          </button>
        )}
      </div>

      <div className="feature-glass-card" style={{ marginBottom: '80px' }}>
        {!hasUnpaidOrders ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Package size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p style={{ color: 'var(--text-dim)', marginBottom: '20px', fontSize: '16px' }}>Bạn không có đơn hàng nào đang chờ thanh toán.</p>
            <button onClick={() => window.location.href='/profile'} className="btn-primary" style={{ padding: '12px 30px', fontSize: '16px' }}>
              Xem lịch sử đơn hàng
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {unpaidOrders.map((o, idx) => (
              <div key={idx} style={{ background: 'rgba(0,0,0,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)' }}>Đơn #{o.id}</span>
                    <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, background: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24' }}>
                      CHỜ THANH TOÁN
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-dim)', fontSize: '14px' }}>Ngày đặt: {o.orderedDate}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', color: 'var(--text-dim)', marginBottom: '4px' }}>Tổng thanh toán</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--aurora-purple)' }}>{o.total?.toLocaleString()}đ</div>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button onClick={() => setSelectedOrder(o)} style={{ background: 'rgba(45, 212, 191, 0.1)', color: 'var(--aurora-cyan)', border: '1px solid rgba(45, 212, 191, 0.2)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Eye size={14} /> Chi tiết
                    </button>
                    <button onClick={() => handleCancelOrder(o.id)} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Trash2 size={14} /> Hủy đơn
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPaymentModal && (
        <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div className="feature-glass-card admin-modal-card" style={{ width: '450px', padding: '30px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CreditCard color="var(--aurora-cyan)" size={28} />
                Thanh toán đơn hàng
              </h3>
              <button onClick={() => !paying && setShowPaymentModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', opacity: paying ? 0.5 : 1 }}>
                <X size={24} />
              </button>
            </div>
            
            <p style={{ color: 'var(--text-dim)', marginBottom: '24px', fontSize: '14px' }}>
              Vui lòng cung cấp thông tin giao hàng để chúng tôi tiến hành xử lý đơn hàng của bạn.
            </p>

            <form onSubmit={confirmPayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Họ và tên</label>
                <input 
                  type="text" 
                  value={paymentForm.name}
                  onChange={(e) => setPaymentForm({...paymentForm, name: e.target.value})}
                  placeholder="Nhập họ tên người nhận" 
                  required
                  disabled={paying}
                  style={{
                    width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', 
                    border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Số điện thoại</label>
                <input 
                  type="tel" 
                  value={paymentForm.phone}
                  onChange={(e) => setPaymentForm({...paymentForm, phone: e.target.value})}
                  placeholder="Nhập số điện thoại" 
                  required
                  disabled={paying}
                  style={{
                    width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', 
                    border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Địa chỉ giao hàng</label>
                <textarea 
                  value={paymentForm.address}
                  onChange={(e) => setPaymentForm({...paymentForm, address: e.target.value})}
                  placeholder="Nhập địa chỉ chi tiết (số nhà, đường, phường/xã, quận/huyện...)" 
                  required
                  disabled={paying}
                  rows={3}
                  style={{
                    width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.03)', 
                    border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'var(--text-main)', outline: 'none', resize: 'none'
                  }}
                />
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', color: 'var(--text-dim)', fontWeight: 500 }}>Phương thức thanh toán</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <label style={{ flex: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', border: paymentForm.method === 'COD' ? '1px solid var(--aurora-cyan)' : '1px solid var(--glass-border)', borderRadius: '12px', background: paymentForm.method === 'COD' ? 'rgba(6,182,212,0.05)' : 'rgba(0,0,0,0.03)', transition: 'var(--transition)' }}>
                    <input type="radio" name="paymentMethod" value="COD" checked={paymentForm.method === 'COD'} onChange={(e) => setPaymentForm({...paymentForm, method: e.target.value})} style={{ margin: 0 }} />
                    <span style={{ fontSize: '14px', color: 'var(--text-main)' }}>Tiền mặt (COD)</span>
                  </label>
                  <label style={{ flex: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', border: paymentForm.method === 'VNPAY' ? '1px solid var(--aurora-cyan)' : '1px solid var(--glass-border)', borderRadius: '12px', background: paymentForm.method === 'VNPAY' ? 'rgba(6,182,212,0.05)' : 'rgba(0,0,0,0.03)', transition: 'var(--transition)' }}>
                    <input type="radio" name="paymentMethod" value="VNPAY" checked={paymentForm.method === 'VNPAY'} onChange={(e) => setPaymentForm({...paymentForm, method: e.target.value})} style={{ margin: 0 }} />
                    <span style={{ fontSize: '14px', color: 'var(--text-main)' }}>VNPAY</span>
                  </label>
                </div>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                <button type="button" className="btn-secondary" disabled={paying} onClick={() => setShowPaymentModal(false)} style={{ flex: 1, padding: '14px' }}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary" disabled={paying} style={{ flex: 1, padding: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {paying ? (
                    <>
                      <span className="loader" style={{ width: '18px', height: '18px', border: '2px solid #fff', borderBottomColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }}></span>
                      Đang xử lý...
                    </>
                  ) : 'Xác nhận thanh toán'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div className="feature-glass-card admin-modal-card" style={{ width: '600px', padding: '30px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Package color="var(--aurora-cyan)" size={28} />
                Chi tiết Đơn #{selectedOrder.id}
              </h3>
              <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ background: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', marginBottom: '20px' }}>
              <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Ngày đặt:</span> {selectedOrder.orderedDate}</p>
              <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Trạng thái:</span> <span style={{ color: '#fbbf24', fontWeight: 600 }}>CHỜ THANH TOÁN</span></p>
              <p style={{ margin: '5px 0' }}><span style={{ color: 'var(--text-dim)' }}>Tổng tiền:</span> <strong style={{ color: 'var(--aurora-purple)' }}>{selectedOrder.total?.toLocaleString()}đ</strong></p>
            </div>

            <h4 style={{ marginBottom: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '10px', fontSize: '18px' }}>Sản phẩm đã đặt</h4>
            
            <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '5px' }}>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(0,0,0,0.03)', padding: '12px', borderRadius: '12px' }}>
                  {item.product?.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.productName} style={{ width: '60px', height: '60px', objectFit: 'contain', background: 'white', borderRadius: '8px' }} />
                  ) : (
                    <div style={{ width: '60px', height: '60px', background: 'rgba(0,0,0,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package size={24} /></div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{item.product?.productName}</div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '13px' }}>{item.product?.price?.toLocaleString()}đ x {item.quantity}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--aurora-cyan)' }}>
                    {item.subTotal?.toLocaleString()}đ
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary" style={{ padding: '10px 24px' }}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BlogPage = () => {
  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '80px', maxWidth: '1000px', margin: '0 auto', padding: '120px 20px 80px' }}>
      <div className="section-header">
        <h2>Góc <span>Công Nghệ</span></h2>
        <p style={{ color: 'var(--text-dim)', marginTop: '8px' }}>Cập nhật tin tức và bài viết mới nhất từ thế giới công nghệ</p>
      </div>

      <div style={{ display: 'grid', gap: '30px' }}>
        {ARTICLES_DATA.map(article => (
          <div key={article.id} className="feature-glass-card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ width: '100%', height: '250px', background: `url(${article.image}) center/cover no-repeat` }}></div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span className="hero-pill" style={{ color: 'var(--aurora-cyan)', border: '1px solid var(--aurora-cyan)', background: 'rgba(45, 212, 191, 0.1)' }}>{article.category}</span>
                <span style={{ color: 'var(--text-dim)', fontSize: '14px' }}>{article.date}</span>
              </div>
              <h3 style={{ fontSize: '24px', lineHeight: '1.4' }}>{article.title}</h3>
              <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>{article.summary}</p>
              <Link to={`/blog/${article.id}`} style={{ alignSelf: 'flex-start', marginTop: '8px', textDecoration: 'none' }}>
                <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', fontSize: '14px' }}>Xem chi tiết <ArrowRight size={16} /></button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const BlogDetailPage = () => {
  const { id } = useParams();
  const article = ARTICLES_DATA.find(a => a.id === parseInt(id));

  if (!article) {
    return (
      <div style={{ paddingTop: '150px', textAlign: 'center', minHeight: '100vh' }}>
        <h2>Không tìm thấy bài viết</h2>
        <Link to="/blog" style={{ color: 'var(--aurora-cyan)' }}>Quay lại danh sách</Link>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '80px', maxWidth: '800px', margin: '0 auto', padding: '120px 20px 80px' }}>
      <div style={{ marginBottom: '40px' }}>
        <Link to="/blog" style={{ color: 'var(--aurora-cyan)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Quay lại Góc Công Nghệ
        </Link>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
          <span className="hero-pill">{article.category}</span>
          <span style={{ color: 'var(--text-dim)' }}>{article.date}</span>
        </div>
        <h1 style={{ fontSize: '36px', lineHeight: '1.3', marginBottom: '24px' }}>{article.title}</h1>
        <p style={{ fontSize: '18px', color: 'var(--text-dim)', lineHeight: '1.6', fontStyle: 'italic', borderLeft: '4px solid var(--aurora-cyan)', paddingLeft: '16px' }}>
          {article.summary}
        </p>
      </div>

      <img src={article.image} alt={article.title} style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '16px', marginBottom: '40px', border: '1px solid var(--glass-border)' }} />

      <div className="feature-glass-card" style={{ padding: '40px' }}>
        <div className="blog-content" style={{ lineHeight: '1.8', fontSize: '17px', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '20px' }} dangerouslySetInnerHTML={{ __html: article.content || '<p>Nội dung đang được cập nhật...</p>' }} />
      </div>
    </div>
  );
};

const Footer = () => {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;

  return (
    <footer className="footer-glass">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <Link to="/" className="logo">
              <Hexagon size={24} color="var(--aurora-cyan)" />
              <span className="logo-text">RAIN<span>FOREST</span></span>
            </Link>
            <p>Nền tảng mua sắm đẳng cấp được vận hành bởi kiến trúc vi dịch vụ (Microservices) tân tiến nhất.</p>
          </div>
          <div className="footer-col">
            <h4>Hệ sinh thái</h4>
            <a href="#">Sản phẩm cao cấp</a>
            <a href="#">Giải pháp doanh nghiệp</a>
            <a href="#">Đám mây phân tán</a>
          </div>
          <div className="footer-col">
            <h4>Hỗ trợ</h4>
            <a href="#">Bảo mật & Quyền riêng tư</a>
            <a href="#">Điều khoản sử dụng</a>
            <a href="#">Liên hệ 24/7</a>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; 2026 RainForest Microservices Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

const CartPage = ({ cartItems, fetchCart }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getCartId = () => {
    let id = localStorage.getItem('cartId');
    if (!id) {
      id = Math.floor(Math.random() * 1000000).toString();
      localStorage.setItem('cartId', id);
    }
    return id;
  };

  const handleRemove = async (productId) => {
    try {
      const res = await fetch(`http://localhost:8900/api/shop/cart?productId=${productId}`, {
        method: 'DELETE',
        headers: { 'cartId': getCartId() }
      });
      if (res.ok) fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('auth_token');
    const username = localStorage.getItem('username');
    if (!token) {
      alert("Vui lòng đăng nhập để thanh toán!");
      window.location.href = '/login';
      return;
    }
    
    setLoading(true);
    try {
      const profileRes = await fetch(`http://localhost:8900/api/accounts/users?name=${username}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileRes.ok) {
        const user = await profileRes.json();
        const orderRes = await fetch(`http://localhost:8900/api/shop/order/${user.id}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'cartId': getCartId()
          }
        });
        if (orderRes.ok) {
          fetchCart(); 
          navigate('/orders');
        } else {
          alert('Lỗi đặt hàng. Vui lòng thử lại.');
        }
      } else {
        alert('Không thể xác thực thông tin người dùng.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  const total = cartItems.reduce((sum, item) => sum + (item.subTotal || 0), 0);

  return (
    <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '80px', maxWidth: '900px', margin: '0 auto' }}>
      <div className="section-header">
        <h2>Giỏ <span>Hàng</span></h2>
      </div>
      
      {cartItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(0,0,0,0.02)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
          <ShoppingCart size={64} style={{ opacity: 0.2, marginBottom: '20px' }} />
          <h3>Giỏ hàng trống</h3>
          <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>Hãy khám phá các siêu phẩm công nghệ của chúng tôi!</p>
          <Link to="/catalog" className="btn-primary" style={{ display: 'inline-block' }}>Khám phá ngay</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="feature-glass-card" style={{ padding: '0' }}>
            {cartItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px', borderBottom: idx !== cartItems.length - 1 ? '1px solid var(--glass-border)' : 'none' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '16px', background: 'rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {item.product?.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Cpu size={40} style={{ opacity: 0.5 }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '18px', marginBottom: '8px' }}>{item.product?.productName}</h4>
                  <div style={{ color: 'var(--aurora-cyan)', fontWeight: 600 }}>{item.product?.price?.toLocaleString()}đ</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '12px', padding: '4px' }}>
                    <button onClick={() => {
                      if (item.quantity > 1) {
                        fetch(`http://localhost:8900/api/shop/cart?productId=${item.product.id}&quantity=${item.quantity - 1}`, { method: 'POST', headers: { 'cartId': getCartId() } }).then(() => fetchCart());
                      } else {
                        handleRemove(item.product.id);
                      }
                    }} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '4px 8px' }}>-</button>
                    <div style={{ minWidth: '24px', textAlign: 'center' }}>{item.quantity}</div>
                    <button onClick={() => {
                      fetch(`http://localhost:8900/api/shop/cart?productId=${item.product.id}&quantity=${item.quantity + 1}`, { method: 'POST', headers: { 'cartId': getCartId() } }).then(() => fetchCart());
                    }} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '4px 8px' }}>+</button>
                  </div>
                  <div style={{ fontWeight: 600, width: '120px', textAlign: 'right' }}>{item.subTotal?.toLocaleString()}đ</div>
                  <button onClick={() => handleRemove(item.product?.id)} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', padding: '10px', borderRadius: '12px', cursor: 'pointer' }}><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="feature-glass-card" style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: 'var(--text-dim)', marginBottom: '8px' }}>Tổng thanh toán</div>
              <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--aurora-purple)' }}>{total.toLocaleString()}đ</div>
            </div>
            <button onClick={handleCheckout} disabled={loading} className="btn-primary" style={{ padding: '16px 40px', fontSize: '18px' }}>
              {loading ? 'Đang xử lý...' : 'Thanh Toán Ngay'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  const getCartId = () => {
    let id = localStorage.getItem('cartId');
    if (!id) {
      id = Math.floor(Math.random() * 1000000).toString();
      localStorage.setItem('cartId', id);
    }
    return id;
  };

  const fetchCart = async () => {
    try {
      const res = await fetch('http://localhost:8900/api/shop/cart', {
        headers: { 'cartId': getCartId() }
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = async (product) => {
    try {
      const existingItem = cartItems.find(item => item.product?.id === product.id);
      const newQuantity = existingItem ? existingItem.quantity + 1 : 1;
      
      const res = await fetch(`http://localhost:8900/api/shop/cart?productId=${product.id}&quantity=${newQuantity}`, {
        method: 'POST',
        headers: { 'cartId': getCartId() }
      });
      if (res.ok) {
        fetchCart();
        alert(`Đã thêm ${product.productName} vào giỏ hàng!`);
      } else {
        alert('Lỗi: Hệ thống đang quá tải hoặc dịch vụ Order-Service chưa khởi động xong. Vui lòng thử lại sau vài giây!');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối máy chủ! Không thể thêm vào giỏ hàng.');
    }
  };

  const fetchProducts = async () => {
    try {
      const timestamp = new Date().getTime();
      const res = await fetch(`http://localhost:8900/api/catalog/products?_t=${timestamp}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
        return data;
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
    return [];
  };

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, []);

  const customCats = JSON.parse(localStorage.getItem('customCats') || '[]');
  const allCategories = [...new Set([...customCats, ...products.map(p => p.category)])].filter(Boolean);

  return (
    <Router>
      <div className="premium-app">
        <DynamicBackground />
        <ToastContainer />
        <Navbar cartItems={cartItems} categories={allCategories} />
        <main style={{ position: 'relative', zIndex: 2 }}>
          <Routes>
            <Route path="/" element={<HomePage products={products} addToCart={addToCart} />} />
            <Route path="/catalog" element={<CatalogPage products={products} addToCart={addToCart} />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:id" element={<BlogDetailPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/vnpay-result" element={<VNPayResultPage />} />
            <Route path="/product/:id" element={<ProductDetailPage products={products} addToCart={addToCart} />} />
            <Route path="/admin" element={<AdminPage products={products} fetchProducts={fetchProducts} />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cart" element={<CartPage cartItems={cartItems} fetchCart={fetchCart} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/change-password" element={<AdminChangePasswordPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;

