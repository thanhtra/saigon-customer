import Breadcrumb from 'components/common/breadcrumb';
import SeoHead from 'components/common/seo-head';
import LandFilter from 'components/land/land-filter';
import LandsContent from 'components/land/lands-content';
import { useLandRouter } from 'hooks/useLandRouter';
import { getLands } from 'lib/api/land.api';
import { normalizeLandQuery } from 'lib/utils/normalizeLandQuery';
import DemandModal from 'components/common/demand-modal';
import { useCallback, useState } from 'react';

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

    return (
        <>
            {/* <SeoHead
                title="Bất động sản Sài Gòn | Mua bán, cho thuê nhà đất chính chủ"
                description="Tổng hợp bất động sản tại Sài Gòn: mua bán, cho thuê nhà đất, căn hộ, mặt bằng chính chủ. Giá tốt, pháp lý rõ ràng, cập nhật liên tục mỗi ngày."
                image="https://tratimnha.com/og/land.jpg"
                url="https://tratimnha.com/bat-dong-san"
            /> */}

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
