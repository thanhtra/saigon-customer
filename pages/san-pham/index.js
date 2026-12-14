import { useMemo } from 'react';
import Breadcrumb from 'components/common/breadcrumb';
import { shopeeCategories } from 'lib/constants/affiliate';
import Head from 'next/head';

const FALLBACK_IMAGE = '/affiliate/placeholder.png';
const PAGE_URL = 'https://tratimnha.com/san-pham';
const PAGE_TITLE = 'Danh mục sản phẩm | Deal ngon mỗi ngày';
const PAGE_DESCRIPTION = 'Tổng hợp danh mục sản phẩm: đặc sản, thời trang, gia dụng, đồ dùng nhà ở. Bấm xem ưu đãi mới nhất.';
const OG_IMAGE = 'https://tratimnha.com/og/san-pham.jpg';

export async function getServerSideProps() {
    try {
        // require trong hàm để module đọc thư mục ảnh chỉ chạy ở server
        const { getRandomCategoryImages } = require('lib/utils/affiliate-images');

        return {
            props: {
                categories: getRandomCategoryImages(shopeeCategories),
            },
        };
    } catch {
        // Lỗi đọc ảnh thì vẫn hiển thị danh mục với ảnh mặc định, không trả 404
        return { props: { categories: shopeeCategories } };
    }
}

export default function ProductCategoryPage({ categories = [] }) {
    const jsonLd = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Danh mục sản phẩm Shopee',
            itemListElement: categories.map((cat, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: cat.name,
                url: cat.url,
            })),
        }),
        [categories]
    );

    return (
        <>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta key="description" name="description" content={PAGE_DESCRIPTION} />
                <link key="canonical" rel="canonical" href={PAGE_URL} />

                <meta key="og:type" property="og:type" content="website" />
                <meta key="og:title" property="og:title" content={PAGE_TITLE} />
                <meta key="og:description" property="og:description" content={PAGE_DESCRIPTION} />
                <meta key="og:image" property="og:image" content={OG_IMAGE} />
                <meta key="og:image:secure_url" property="og:image:secure_url" content={OG_IMAGE} />
                <meta key="og:url" property="og:url" content={PAGE_URL} />

                <script
                    key="ld-json"
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </Head>

            <section className="container category-page">
                <div className="page-head">
                    <Breadcrumb title="Danh mục sản phẩm" />
                </div>

                {categories.length === 0 ? (
                    <p className="category-empty">Danh mục đang được cập nhật.</p>
                ) : (
                    <ul className="category-grid">
                        {categories.map((cat, index) => (
                            <li key={cat.id}>
                                <a
                                    href={cat.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="category-card"
                                    aria-label={`${cat.name} - xem ưu đãi trên Shopee (mở tab mới)`}
                                >
                                    {cat.hot && (
                                        <span className="category-badge">HOT</span>
                                    )}

                                    <img
                                        src={cat.image || FALLBACK_IMAGE}
                                        alt={cat.name}
                                        width={400}
                                        height={300}
                                        loading={index < 6 ? 'eager' : 'lazy'}
                                        decoding="async"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = FALLBACK_IMAGE;
                                        }}
                                    />
                                    <div className="category-overlay" />

                                    <div className="category-card-content">
                                        <h2>{cat.name}</h2>
                                        {cat.description && <p>{cat.description}</p>}
                                        <span className="cta">Xem ưu đãi</span>
                                    </div>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}