import Breadcrumb from 'components/common/breadcrumb';
import LandFilter from 'components/land/land-filter';
import LandsContent from 'components/land/lands-content';
import { useLandRouter } from 'hooks/useLandRouter';
import { getLands } from 'lib/api/land.api';
import { normalizeLandQuery } from 'lib/utils/normalizeLandQuery';
import DemandModal from 'components/common/demand-modal';
import { useCallback, useState } from 'react';
import Head from 'next/head';

const PAGE_URL = 'https://tratimnha.com/bat-dong-san';
const OG_IMAGE = 'https://tratimnha.com/og/land.jpg';

export async function getServerSideProps({ query }) {
    try {
        const payload = normalizeLandQuery(query);
        const res = await getLands(payload);

        if (!res?.success) {
            return {
                props: {
                    lands: [],
                    meta: {},
                },
            };
        }

        return {
            props: {
                lands: res.result?.data ?? [],
                meta: res.result?.meta ?? {},
            },
        };
    } catch {
        return {
            props: {
                lands: [],
                meta: {},
            },
        };
    }
}

const LandPage = ({ lands, meta }) => {
    const { query, search, paginate } = useLandRouter();
    const [isDemandOpen, setIsDemandOpen] = useState(false);

    const openDemandModal = useCallback(() => setIsDemandOpen(true), []);
    const closeDemandModal = useCallback(() => setIsDemandOpen(false), []);

    const total = meta?.itemCount ?? 0;
    const pageTitle = `Nhà phố Sài Gòn - ${total} bất động sản đang bán, pháp lý rõ ràng`;
    const pageDescription = `Tổng hợp ${total} nhà phố, bất động sản đang bán tại Sài Gòn. Thông tin minh bạch, giá tham khảo sát thị trường, lọc theo khu vực và mức giá.`;


    return (
        <>
            <Head>
                <title>{pageTitle}</title>
                <meta key="description" name="description" content={pageDescription} />
                <link key="canonical" rel="canonical" href={PAGE_URL} />

                <meta key="og:type" property="og:type" content="website" />
                <meta key="og:title" property="og:title" content={pageTitle} />
                <meta key="og:description" property="og:description" content={pageDescription} />
                <meta key="og:image" property="og:image" content={OG_IMAGE} />
                <meta key="og:image:secure_url" property="og:image:secure_url" content={OG_IMAGE} />
                <meta key="og:url" property="og:url" content={PAGE_URL} />
            </Head>

            <section className="container lands-page">
                <div className="page-head">
                    <Breadcrumb
                        title={`Tất cả ${meta?.itemCount ?? 0} bất động sản`}
                    />

                    <button
                        type="button"
                        className="btn-get-demand"
                        onClick={openDemandModal}
                    >
                        Gửi yêu cầu tìm nhà
                    </button>
                </div>

                <div className="lands-main">
                    <aside className="section-filter">
                        <LandFilter
                            query={query}
                            searchLands={search}
                        />
                    </aside>

                    <main className="section-content">
                        <LandsContent
                            lands={lands}
                            meta={meta}
                            changePage={paginate}
                        />
                    </main>
                </div>

                <DemandModal
                    open={isDemandOpen}
                    onClose={closeDemandModal}
                    label="nhà"
                    placeholder="VD: Cần mua nhà hẻm xe hơi Q.Gò Vấp, 4x15m, giá 5-6 tỷ, sổ hồng riêng..."
                    timeLabel="Thời gian dự kiến"
                />
            </section>
        </>
    );
};

export default LandPage;
