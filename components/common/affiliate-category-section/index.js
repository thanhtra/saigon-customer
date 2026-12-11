const AffiliateCategorySection = ({ categories = [] }) => {
    if (!categories.length) return null;

    return (
        <div className="category-page room-section affiliate-section">
            <h3 className="section-title">Sản phẩm giảm giá hôm nay</h3>

            <div className="category-grid">
                {categories.map((cat) => (
                    <a
                        key={cat.id}
                        href={cat.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="category-card"
                    >
                        <span className="category-badge">HOT</span>

                        <img src={cat.image} alt={cat.name} loading="lazy" />
                        <div className="category-overlay" />

                        <div className="category-card-content">
                            <h3>{cat.name}</h3>
                            {cat.description && <p>{cat.description}</p>}
                            <span className="cta">Xem ưu đãi</span>
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
};

export default AffiliateCategorySection;