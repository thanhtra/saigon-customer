import Breadcrumb from 'components/common/breadcrumb';
import SeoHead from 'components/common/seo-head';
import RoomFilter from 'components/room/room-filter';
import RoomsContent from 'components/room/rooms-content';
import { useRoomRouter } from 'hooks/useRoomRouter';
import { getRooms } from 'lib/api/room.api';
import { normalizeRoomQuery } from 'lib/utils/normalizeRoomQuery';
import { PageUrl, UserRole } from 'lib/constants/tech';
import Link from 'next/link';
import { useSelector } from 'react-redux';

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
    const isAdmin = user?.role === UserRole.Admin;
    const isSales = user?.role === UserRole.Sale;
    const hasAccess = isAdmin || isSales;

    return (
        <>
            {/* <SeoHead
                title="Nhà ở cho thuê tại Sài Gòn | Phòng trọ, căn hộ, nhà nguyên căn"
                description="Tổng hợp nhà ở cho thuê tại Sài Gòn: phòng trọ, căn hộ, nhà nguyên căn chính chủ. Giá tốt, cập nhật liên tục."
                image="https://tratimnha.com/og/room.jpg"
                url="https://tratimnha.com/nha-o-cho-thue"
            /> */}

            <section className="container rooms-page">
                <div className="page-head">
                    <Breadcrumb
                        title={`Tất cả ${meta?.itemCount ?? 0} nhà ở cho thuê`}
                    />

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
            </section>
        </>
    );
};

export default RentalPage;
