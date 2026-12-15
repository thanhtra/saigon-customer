
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';

import { SLIDES } from 'lib/constants/data';

const PageIntro = () => (
    <section
        className="page-intro"
        aria-roledescription="carousel"
        aria-label="Giới thiệu"
    >
        <Swiper
            modules={[Autoplay, EffectFade, Pagination]}
            autoplay={{
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            }}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            pagination={{ clickable: true }}
            loop
            speed={800}
        >
            {SLIDES.map((item, index) => (
                <SwiperSlide key={item.title || index}>
                    <div className="page-intro-slide">
                        <Image
                            src={item.image}
                            alt={item.title || 'Giới thiệu TraTimNha'}
                            layout="fill"
                            objectFit="cover"
                            sizes="100vw"
                            quality={70}
                            priority={index === 0}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            className="page-intro-bg"
                        />

                        <div className="container">
                            <div className="page-intro-slide-content">
                                <h2 className="p-i-title">
                                    {item.title}
                                </h2>
                                <p className="p-i-desc">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    </section>
);

export default PageIntro;
