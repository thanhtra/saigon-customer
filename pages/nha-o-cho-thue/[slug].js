
import Breadcrumb from 'components/common/breadcrumb';
import PopupContact from 'components/common/popup-contact-room';
import RoomContent from 'components/room/room-content';
import Description from 'components/room/room-description';
import RoomGallery from 'components/room/room-gallery';
import { getContact, getRoomDetail } from 'lib/api/room.api';
import { PageUrl, UserRole } from 'lib/constants/tech';
import { formatOtherFee, formatVnd } from 'lib/utils';
import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import RoomActionsDetail from 'components/common/room-actions-detail';
import { WaterUnitOptions, RentalAmenityOptions } from 'lib/constants/data';
import AffiliateCategorySection from 'components/common/affiliate-category-section';
import { shopeeCategories } from 'lib/constants/affiliate';
import Head from 'next/head';

export async function getServerSideProps({ params }) {
    try {
        const { slug } = params;
        const res = await getRoomDetail(slug);

        if (!res?.success || !res?.result) {
            return { notFound: true };
        }

        const { getRandomCategoryImages } = require('lib/utils/affiliate-images');

        return {
            props: {
                room: res.result,
                categories: getRandomCategoryImages(shopeeCategories),
            },
        };
    } catch {
        return { notFound: true };
    }
}

const RoomDetailPage = ({ room, categories }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);

    const [isContactOpen, setIsContactOpen] = useState(false);
    const [loadingContact, setLoadingContact] = useState(false);
    const [contact, setContact] = useState(null);
    const [copying, setCopying] = useState(false);

    const isAdmin = user?.role === UserRole.Admin;
    const isSales = user?.role === UserRole.Sale;

    const closeContactModal = useCallback(() => {
        setIsContactOpen(false);
    }, []);

    const openContactModal = useCallback(async () => {
        const rentalId = room?.rental?.id;
        if (!rentalId || loadingContact) return;

        try {
            setLoadingContact(true);

            const res = await getContact(rentalId);

            if (!res?.success) throw new Error();


            setContact(res.result);
            setIsContactOpen(true);
        } catch {
            toast.error('Không lấy được thông tin liên hệ');
        } finally {
            setLoadingContact(false);
        }
    }, [room?.id, loadingContact, contact, dispatch]);

    const htmlToText = (html = '') => {
        const div = document.createElement('div');
        div.innerHTML = (html || '')
            .replace(/<br\s*\/?>\n?/gi, '\n')
            .replace(/<\/(p|div|li)>\n?/gi, '\n');

        return (div.textContent || '').replace(/\u00a0/g, ' ').trim();
    };

    const buildSalesContent = () => {
        const cleanDescription = htmlToText(room.description);

        const rental = room?.rental || {};

        const waterFee =
            rental.fee_water > 0
                ? `Nước: ${formatVnd(rental.fee_water, { suffix: null })}${rental.water_unit
                    ? ` ${WaterUnitOptions[rental.water_unit] || ''}`
                    : ''
                }`
                : null;

        const amenitiesText =
            room?.amenities?.length
                ? `Tiện ích: ${room.amenities
                    .map(key => RentalAmenityOptions[key])
                    .filter(Boolean)
                    .join(' - ')}`
                : null;

        const lines = [
            `${room.title} (${room.room_code})`,
            '',
            room.room_number ? `Mã phòng: ${room.room_number}` : null,
            '',
            `Địa chỉ: ${rental.address_detail_display || ''}`,
            '----------------',

            `Giá: ${formatVnd(room.price)}/tháng`,

            rental.fee_electric
                ? `Điện: ${formatVnd(rental.fee_electric)}`
                : null,

            waterFee,

            rental.fee_wifi
                ? `Wifi: ${formatVnd(rental.fee_wifi)}`
                : null,

            rental.fee_parking
                ? `Giữ xe: ${formatVnd(rental.fee_parking)}`
                : null,

            rental.fee_service
                ? `Dịch vụ: ${formatVnd(rental.fee_service)}`
                : null,

            rental.fee_other
                ? `Phí khác: ${formatOtherFee(rental.fee_other)}`
                : null,
            '',

            '----------------',
            room.max_people ? `Ở tối đa: ${room.max_people} người` : null,
            room.area ? `Diện tích: ${room.area} m²` : null,
            amenitiesText,
            rental.note?.trim(),
            cleanDescription,
            '',
            '----------------',
            `Liên hệ: ${user?.name ?? ''} - Gọi/Zalo: ${user?.phone ?? ''}`,
        ];

        return lines.filter(Boolean).join('\n');
    };

    const copyText = async (text) => {
        // Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (e) {
                console.log("Clipboard API failed:", e);
            }
        }

        // Fallback cho Safari/iPhone
        const textarea = document.createElement("textarea");
        textarea.value = text;

        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);

        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        const success = document.execCommand("copy");

        textarea.remove();

        if (!success) {
            throw new Error("Copy failed");
        }
    };

    const handleCopySalesInfo = async () => {
        try {

            const content = buildSalesContent();
            // await navigator.clipboard.writeText(content);
            await copyText(content);

            setCopying(true);
            toast.success('Đã copy');
        } catch {
            toast.error('Copy thất bại');
        } finally {
            setCopying(false);
        }
    };

    const downloadAllImages = async () => {
        const images = (room.uploads || [])
            .filter(img => img.file_path)
            .map(img => `${process.env.NEXT_PUBLIC_API_URL}/uploads${img.file_path}`);

        if (!images.length) {
            toast.error('Không có hình');
            return;
        }

        for (let i = 0; i < images.length; i++) {
            try {
                const url = images[i];

                const res = await fetch(url);
                if (!res.ok) throw new Error();

                const blob = await res.blob();
                const objectUrl = URL.createObjectURL(blob);

                const a = document.createElement('a');
                a.href = objectUrl;

                const random = Math.floor(Math.random() * 100000);
                a.download = `${room.room_code || 'room'}-${random}.jpg`;

                document.body.appendChild(a);
                a.click();
                a.remove();

                URL.revokeObjectURL(objectUrl);

                await new Promise(r => setTimeout(r, 500));
            } catch (err) {
                console.log('❌ Lỗi ảnh:', images[i], err);
            }
        }

        toast.success('Hoàn tất tải hình');

    };

    const uploads = room?.uploads || [];
    const coverImage = uploads.find(u => u.is_cover) || uploads.find(u => u.file_path);
    const title = `${room.title} - ${formatVnd(room.price)}`;
    const description = `${room.title}, ${room?.rental?.address_detail_display}. Giá tốt, pháp lý rõ ràng.`;
    const filePath = coverImage?.file_path;
    const ogImage = filePath
        ? `${process.env.NEXT_PUBLIC_API_URL}/uploads${filePath}`
        : 'https://tratimnha.com/og/room.jpg';
    const url = `https://tratimnha.com/nha-o-cho-thue/${room.slug}`;


    return (
        <>
            <Head>
                <title>{title}</title>
                <meta key="description" name="description" content={description} />
                <meta key="og:type" property="og:type" content="article" />
                <meta key="og:title" property="og:title" content={title} />
                <meta key="og:description" property="og:description" content={description} />
                <meta key="og:image" property="og:image" content={ogImage} />
                <meta key="og:image:secure_url" property="og:image:secure_url" content={ogImage} />
                <meta key="og:url" property="og:url" content={url} />
            </Head>

            <section className="container room-detail-page">
                <div className="page-head">
                    <Breadcrumb menu={PageUrl.Rental} title={room.title} />
                </div>

                <div className="room-detail-grid">
                    <div className="room-detail-left">
                        <RoomGallery
                            images={room.uploads || []}
                            room
                        />

                        <div className="room-section">
                            <h3 className="section-title">Mô tả chi tiết</h3>
                            <Description room={room} />
                        </div>
                    </div>

                    <aside className="room-detail-right">
                        <RoomContent room={room} />

                        <RoomActionsDetail
                            roomId={room.id}
                            rentalId={room?.rental?.id}
                            roomCode={room?.room_code}
                            title={room?.title}
                            address={room?.rental?.address_detail_display}
                            updatedAt={room?.updatedAt}
                            videoUrl={room?.video_url}
                        />

                        {(isAdmin || isSales) && (
                            <div className="admin-contact-box">
                                <button
                                    type="button"
                                    className={`btn btn-contact-owner ${copying ? 'is-loading' : ''
                                        }`}
                                    onClick={handleCopySalesInfo}
                                    disabled={copying}
                                >
                                    {copying ? 'Đang copy...' : '📋 Copy thông tin'}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-contact-owner"
                                    onClick={downloadAllImages}
                                >
                                    ⬇️ Tải hình
                                </button>
                            </div>
                        )}

                        {isAdmin && (
                            <div className="admin-contact-box">
                                <button
                                    type="button"
                                    className={`btn btn-contact-owner ${loadingContact ? 'is-loading' : ''}`}
                                    onClick={openContactModal}
                                    disabled={loadingContact}
                                >
                                    {loadingContact ? 'Đang tải...' : 'Thông tin'}
                                </button>
                            </div>
                        )}
                    </aside>
                </div>

                <AffiliateCategorySection categories={categories} />

                <PopupContact
                    isShow={isContactOpen}
                    hideModal={closeContactModal}
                    contact={contact}
                    roomLink={url}
                />
            </section>
        </>
    );
};

export default RoomDetailPage;
