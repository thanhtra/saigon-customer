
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

export async function getServerSideProps({ params }) {
    try {
        const { slug } = params;
        const res = await getRoomDetail(slug);

        if (!res?.success || !res?.result) {
            return { notFound: true };
        }

        return {
            props: {
                room: res.result,
            },
        };
    } catch {
        return { notFound: true };
    }
}

const RoomDetailPage = ({ room }) => {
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

    const coverImage = room?.uploads?.find(upload => upload.is_cover);
    const title = `${room.title} - ${formatVnd(room.price)}`;
    const description = `${room.title}, ${room?.rental?.address_detail_display}. Giá tốt, pháp lý rõ ràng.`;
    const bkUrl = `${process.env.NEXT_PUBLIC_API_URL}/uploads`;
    const filePath = coverImage?.file_path;
    const ogImage = filePath ? `${bkUrl}${filePath}` : 'https://tratimnha.com/og/room.jpg';
    const url = `https://tratimnha.com/nha-o-cho-thue/${room.slug}`;

    const htmlToText = (html = '') => {
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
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

    // const downloadAllImages = async () => {
    //     const images = (room.uploads || [])
    //         .filter(img => img.file_path)
    //         .map(img => `${process.env.NEXT_PUBLIC_API_URL}/uploads${img.file_path}`);

    //     if (!images.length) {
    //         toast.error('Không có hình');
    //         return;
    //     }

    //     for (let i = 0; i < images.length; i++) {
    //         try {
    //             const url = images[i];

    //             const res = await fetch(url);
    //             if (!res.ok) throw new Error();

    //             const blob = await res.blob();
    //             const objectUrl = URL.createObjectURL(blob);

    //             const a = document.createElement('a');
    //             a.href = objectUrl;

    //             const random = Math.floor(Math.random() * 100000);
    //             a.download = `${room.room_code || 'room'}-${random}.jpg`;

    //             document.body.appendChild(a);
    //             a.click();
    //             a.remove();

    //             URL.revokeObjectURL(objectUrl);

    //             await new Promise(r => setTimeout(r, 500));
    //         } catch (err) {
    //             console.log('❌ Lỗi ảnh:', images[i], err);
    //         }
    //     }

    //     toast.success('Hoàn tất tải hình');

    // };

    const downloadAllImages = async () => {
        const images = (room.uploads || [])
            .filter(img => img.file_path)
            .map(img => `${process.env.NEXT_PUBLIC_API_URL}/uploads${img.file_path}`);

        if (!images.length) {
            toast.error('Không có hình');
            return;
        }

        try {
            // Tải tất cả ảnh song song
            const files = await Promise.all(
                images.map(async (url, i) => {
                    const res = await fetch(url);
                    if (!res.ok) throw new Error(`Fetch lỗi: ${url}`);
                    const blob = await res.blob();
                    const ext = blob.type.split('/')[1] || 'jpg';
                    return new File(
                        [blob],
                        `${room.room_code || 'room'}-${i + 1}.${ext}`,
                        { type: blob.type || 'image/jpeg' }
                    );
                })
            );

            // iOS / Android: dùng share sheet
            if (navigator.canShare && navigator.canShare({ files })) {
                await navigator.share({ files });
                toast.success('Hoàn tất');
                return;
            }

            // Desktop: tải từng file như cũ
            for (const file of files) {
                const objectUrl = URL.createObjectURL(file);
                const a = document.createElement('a');
                a.href = objectUrl;
                a.download = file.name;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(objectUrl), 10000); // đừng revoke ngay
                await new Promise(r => setTimeout(r, 500));
            }
            toast.success('Hoàn tất tải hình');
        } catch (err) {
            if (err?.name === 'AbortError') return; // người dùng đóng share sheet
            console.log('❌ Lỗi tải ảnh:', err);
            toast.error('Tải hình thất bại');
        }
    };

    return (
        <>
            {/* <SeoHead
                title={title}
                description={description}
                image={ogImage}
                url={url}
                type="article"
            /> */}

            <section className="container room-detail-page">
                <Breadcrumb menu={PageUrl.Rental} title={room.title} />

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


                <PopupContact
                    isShow={isContactOpen}
                    hideModal={closeContactModal}
                    contact={contact}
                />
            </section>
        </>
    );
};

export default RoomDetailPage;
