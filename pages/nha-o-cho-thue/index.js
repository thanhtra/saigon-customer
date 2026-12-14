import Breadcrumb from 'components/common/breadcrumb';
import RoomFilter from 'components/room/room-filter';
import RoomsContent from 'components/room/rooms-content';
import { useRoomRouter } from 'hooks/useRoomRouter';
import { getRooms } from 'lib/api/room.api';
import { normalizeRoomQuery } from 'lib/utils/normalizeRoomQuery';
import { PageUrl, UserRole } from 'lib/constants/tech';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import DemandModal from 'components/common/demand-modal';
import { useCallback, useState } from 'react';
import Head from 'next/head';

const PAGE_URL = 'https://tratimnha.com/nha-o-cho-thue';
const OG_IMAGE = 'https://tratimnha.com/og/room.jpg';

export async function getServerSideProps({ query }) {
    try {
        const payload = normalizeRoomQuery(query);
        const res = await getRooms(payload);

        if (!res?.success) {
            return {
                props: {
                    rooms: [],
                    meta: {},
                },
            };
        }

        return {
            props: {
                rooms: res.result?.data ?? [],
                meta: res.result?.meta ?? {},
            },
        };
    } catch {
        return {
            props: {
                rooms: [],
                meta: {},
            },
        };
    }
}

const RentalPage = ({ rooms, meta }) => {
    const { query, search, paginate } = useRoomRouter();
    const { user } = useSelector(state => state.users);
    const [isDemandOpen, setIsDemandOpen] = useState(false);

    const isAdmin = user?.role === UserRole.Admin;
    const isSales = user?.role === UserRole.Sale;
    const hasAccess = isAdmin || isSales;

    const openDemandModal = useCallback(() => setIsDemandOpen(true), []);
    const closeDemandModal = useCallback(() => setIsDemandOpen(false), []);

    const total = meta?.itemCount ?? 0;
    const pageTitle = `Nhà ở cho thuê Sài Gòn - ${total} phòng trọ, căn hộ giá tốt`;
    const pageDescription = `Tổng hợp ${total} nhà ở, phòng trọ cho thuê tại Sài Gòn. Giá công khai, thông tin rõ ràng, lọc theo khu vực và mức giá.`;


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

            <section className="container rooms-page">
                <div className="page-head">
                    <Breadcrumb
                        title={`Tất cả ${meta?.itemCount ?? 0} nhà ở cho thuê`}
                    />

                    <button
                        type="button"
                        className="btn-get-demand"
                        onClick={openDemandModal}
                    >
                        Gửi yêu cầu tìm phòng
                    </button>

                    {hasAccess && (
                        <Link href={PageUrl.CustomerDemand}>
                            <a className="btn-get-demand">
                                Lấy nhu cầu
                            </a>
                        </Link>
                    )}
                </div>

                <div className="rooms-main">
                    <aside className="section-filter">
                        <RoomFilter
                            query={query}
                            searchRooms={search}
                        />
                    </aside>

                    <main className="section-content">
                        <RoomsContent
                            rooms={rooms}
                            meta={meta}
                            changePage={paginate}
                        />
                    </main>
                </div>

                <DemandModal
                    open={isDemandOpen}
                    onClose={closeDemandModal}
                />
            </section>
        </>
    );
};

export default RentalPage;
