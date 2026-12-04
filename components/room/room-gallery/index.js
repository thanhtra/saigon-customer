// import { Swiper, SwiperSlide } from 'swiper/react';
// import { useState, useEffect, useCallback } from 'react';

// const RoomGallery = ({ images = [], room }) => {
//     const [activeIndex, setActiveIndex] = useState(0);

//     useEffect(() => {
//         if (images.length) {
//             const coverImageIndex = images.findIndex(img => img.is_cover);
//             setActiveIndex(coverImageIndex !== -1 ? coverImageIndex : 0);
//         }
//     }, [images]);

//     const imageUrl = useCallback(
//         (path) => `${process.env.NEXT_PUBLIC_API_URL}/uploads${path}`,
//         []
//     );

//     if (!images.length) return null;

//     return (
//         <section className="room-gallery">
//             <div className="room-gallery-main">
//                 <img
//                     src={imageUrl(images[activeIndex].file_path)}
//                     alt={room?.title || 'room'}
//                     loading="eager"
//                     draggable={false}
//                 />
//             </div>

//             <Swiper
//                 slidesPerView={4.5}
//                 spaceBetween={8}
//                 observer={false}
//                 observeParents={false}
//                 resizeObserver={false}

//                 watchOverflow
//                 breakpoints={{
//                     768: {
//                         slidesPerView: 5.5,
//                         spaceBetween: 8,
//                     },
//                     1024: {
//                         slidesPerView: 6.5,
//                         spaceBetween: 8,
//                     },
//                 }}
//                 className="room-gallery-thumbs"
//             >
//                 {images.map((img, index) => (
//                     <SwiperSlide key={img.id}>
//                         <button
//                             type="button"
//                             className={`thumb ${index === activeIndex ? 'active' : ''}`}
//                             onClick={() => setActiveIndex(index)}
//                             aria-label="Xem ảnh"
//                         >
//                             <img
//                                 src={imageUrl(img.file_path)}
//                                 alt="thumbnail"
//                                 loading="lazy"
//                                 draggable={false}
//                             />
//                         </button>
//                     </SwiperSlide>
//                 ))}
//             </Swiper>
//         </section>
//     );
// };

// export default RoomGallery;


import { Swiper, SwiperSlide } from 'swiper/react';
import { useState, useEffect, useCallback, useMemo } from 'react';

const RECRUIT_IMAGE = {
    id: 'tuyendung',
    src: '/images/tuyendung.png',
    alt: 'Tuyển dụng',
};

const RoomGallery = ({ images = [], room }) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const imageUrl = useCallback(
        (path) => `${process.env.NEXT_PUBLIC_API_URL}/uploads${path}`,
        []
    );

    // Ảnh phòng từ DB + ảnh tuyển dụng luôn nằm cuối
    const items = useMemo(
        () => [
            RECRUIT_IMAGE,
            ...images.map((img) => ({
                id: img.id,
                src: imageUrl(img.file_path),
                alt: room?.title || 'room',
            })),
        ],
        [images, imageUrl, room]
    );

    // Chọn ảnh cover làm ảnh chính khi load
    useEffect(() => {
        if (images.length) {
            const coverIndex = images.findIndex((img) => img.is_cover);
            setActiveIndex(coverIndex !== -1 ? coverIndex : 0);
        }
    }, [images]);

    if (!images.length) return null;

    const active = items[activeIndex] || items[0];

    return (
        <section className="room-gallery">
            <div className="room-gallery-main">
                <img
                    src={active.src}
                    alt={active.alt}
                    loading="eager"
                    draggable={false}
                />
            </div>

            <Swiper
                slidesPerView={4.5}
                spaceBetween={8}
                observer={false}
                observeParents={false}
                resizeObserver={false}
                watchOverflow
                breakpoints={{
                    768: { slidesPerView: 5.5, spaceBetween: 8 },
                    1024: { slidesPerView: 6.5, spaceBetween: 8 },
                }}
                className="room-gallery-thumbs"
            >
                {items.map((item, index) => (
                    <SwiperSlide key={item.id}>
                        <button
                            type="button"
                            className={`thumb ${index === activeIndex ? 'active' : ''}`}
                            onClick={() => setActiveIndex(index)}
                            aria-label="Xem ảnh"
                        >
                            <img
                                src={item.src}
                                alt={item.alt}
                                loading="lazy"
                                draggable={false}
                            />
                        </button>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
};

export default RoomGallery;
