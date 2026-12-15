import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import PageIntro from 'components/common/page-intro';
import Subscribe from 'components/common/subscribe';
import FloatingContact from 'components/common/floating-contact';
import useReveal from 'hooks/useReveal';
import { PageUrl } from 'lib/constants/tech';

const ZALO_URL = 'https://zalo.me/0968922006';
const VIDEO_ID = 'YGfiAO2jJAA';

/* ---------- Dữ liệu: sửa nội dung ở đây, không cần đụng vào JSX ---------- */

const FEATURED = [
  {
    id: 'land',
    title: 'Nhà phố Sài Gòn',
    heading: 'Nhà phố Sài Gòn - Thông tin minh bạch, giá trị thực',
    points: [
      'Vị trí rõ ràng - khu dân cư hiện hữu',
      'Pháp lý đầy đủ - hỗ trợ kiểm tra thông tin',
      'Giá tham khảo sát thị trường',
      'Tư vấn trung thực - hỗ trợ giao dịch',
    ],
    image: '/og/land.jpg',
    cta: 'Xem nhà',
    href: PageUrl.Land,
  },
  {
    id: 'rental',
    title: 'Nhà ở cho thuê',
    heading: 'Nhà ở cho thuê - Dễ tìm, dễ thuê',
    points: [
      'Nhà sạch sẽ - thông tin rõ ràng',
      'Khu vực an ninh - sinh hoạt thuận tiện',
      'Giá công khai - hạn chế phát sinh',
      'Gần chợ - trường - khu dân cư',
    ],
    image: '/og/room.jpg',
    cta: 'Xem ngay',
    href: PageUrl.Rental,
  },
  {
    id: 'tool',
    title: 'Tool - Website',
    heading: 'Tool - Website',
    points: [
      'Thiết kế website theo nhu cầu thực tế',
      'Tool đăng bài tự động lên mạng xã hội',
      'Phần mềm quản lý - doanh nghiệp - khách hàng',
      'Tối ưu thao tác - tiết kiệm thời gian vận hành',
      'Hướng dẫn sử dụng - hỗ trợ kỹ thuật lâu dài',
    ],
    image: '/images/intro/tool-phan-mem.jpg',
    cta: 'Tư vấn miễn phí',
    href: ZALO_URL,
    external: true,
  },
  {
    id: 'products',
    title: 'Sản phẩm chất lượng',
    heading: 'Những sản phẩm chất lượng, đã chọn lọc',
    points: [
      'Chỉ giới thiệu sản phẩm tốt, đúng mô tả, dễ sử dụng',
      'Phù hợp cho nhu cầu hằng ngày và sử dụng lâu dài',
      'Mục tiêu của tôi là giúp bạn mua đúng và yên tâm sử dụng',
    ],
    image: '/images/intro/san-pham-chat-luong.jpg',
    cta: 'Xem ngay',
    href: PageUrl.Products,
  },
];

const WHY_US = [
  { icon: 'icon-home', title: 'Giải pháp thực tế', text: 'Tập trung đúng nhu cầu, không dư thừa tính năng, không làm màu.' },
  { icon: 'icon-location', title: 'Minh bạch & rõ ràng', text: 'Thông tin rõ ràng từ bất động sản, phần mềm đến sản phẩm cung cấp.' },
  { icon: 'icon-support', title: 'Hỗ trợ lâu dài', text: 'Không chỉ bàn giao, chúng tôi đồng hành trong quá trình sử dụng.' },
  { icon: 'icon-tool', title: '8+ năm', text: 'Kinh nghiệm thực tế nhiều lĩnh vực.' },
];

const PROCESS = [
  'Tiếp nhận nhu cầu',
  'Đề xuất giải pháp phù hợp',
  'Triển khai & hỗ trợ',
  'Bàn giao - đồng hành lâu dài',
];

const TESTIMONIALS = [
  { quote: 'Tư vấn rất thật, hỗ trợ từ đầu đến cuối.', name: 'Anh Minh', place: 'Gò Vấp' },
  { quote: 'Pháp lý rõ ràng, làm việc rất chuyên nghiệp.', name: 'Chị Lan', place: 'Quận 12' },
];

const FAQ = [
  {
    q: 'Có nhận làm website & tool theo yêu cầu không?',
    a: 'Có, chúng tôi phát triển website, phần mềm và công cụ tự động theo nhu cầu thực tế.',
  },
  {
    q: 'Chi phí môi giới thế nào?',
    a: 'Minh bạch, thỏa thuận rõ ràng ngay từ đầu.',
  },
];

/* ---------- Helpers ---------- */

const scrollToId = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// Chỉ tải iframe YouTube khi người dùng bấm play -> trang nhanh hơn rõ rệt
const VideoPlayer = () => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="video-wrapper">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
          title="Giới thiệu dịch vụ"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" className="video-poster" onClick={() => setPlaying(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span className="play-btn" aria-hidden="true" />
          <span className="sr-only">Phát video giới thiệu dịch vụ</span>
        </button>
      )}
    </div>
  );
};

const FeaturedAction = ({ item }) =>
  item.external ? (
    <a className="btn" href={item.href} target="_blank" rel="noopener noreferrer">
      {item.cta}
    </a>
  ) : (
    <Link href={item.href}>
      <a className="btn">{item.cta}</a>
    </Link>
  );

/* ---------- Page ---------- */

const IndexPage = () => {
  useReveal('.reveal');

  return (
    <>
      <PageIntro />

      <section className="container featured" id="solutions">
        {FEATURED.map((item, index) => (
          <article
            key={item.id}
            className={`featured-item reveal${index % 2 ? ' is-reverse' : ''}`}
          >
            <div className="featured-text">
              <h3 className="des-title">{item.heading}</h3>
              <ul className="feature-list">
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="featured-media">
              <Image
                src={item.image}
                alt={item.title}
                layout="fill"
                objectFit="cover"
                sizes="(min-width: 768px) 60vw, 100vw"
                quality={75}
                priority={index === 0}
                loading={index === 0 ? 'eager' : 'lazy'}
                className="bg-image"
              />

              <div className="overlay" />

              <div className="h-content">
                <p className="f-i-title">{item.title}</p>
                <FeaturedAction item={item} />
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="section section-video">
        <div className="container">
          <div className="video-card">
            <div className="video-content">
              <h2>
                Giải pháp đa lĩnh vực <br />
                <span>Bất động sản - Công nghệ - Sản phẩm chất lượng</span>
              </h2>

              <p>
                Chúng tôi xây dựng nền tảng cho thuê, môi giới bất động sản,
                phát triển website - phần mềm - tool tự động,
                và cung cấp các sản phẩm được chọn lọc kỹ,
                hướng đến giá trị sử dụng thực tế và hiệu quả lâu dài.
              </p>

              <div className="trust-badge">Hơn 500+ khách hàng & dự án đã đồng hành</div>

              <div className="video-actions">
                <button type="button" className="btn-primary" onClick={() => scrollToId('contact')}>
                  Liên hệ tư vấn
                </button>
                <button type="button" className="btn-outline" onClick={() => scrollToId('solutions')}>
                  Xem giải pháp
                </button>
              </div>
            </div>

            <VideoPlayer />
          </div>
        </div>
      </section>

      <section className="section section-why-us">
        <div className="container">
          <header className="section-intro">
            <h2>Vì sao khách hàng chọn chúng tôi?</h2>
            <p>
              Không chỉ cung cấp dịch vụ, chúng tôi tập trung xây dựng giải pháp phù hợp,
              minh bạch và có thể sử dụng lâu dài.
            </p>
          </header>

          <ul className="why-us-grid">
            {WHY_US.map((item) => (
              <li className="why-card" key={item.title}>
                <div className="icon-wrap">
                  <i className={item.icon} aria-hidden="true" />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section work-process">
        <div className="container">
          <h2 className="section-title">Quy trình làm việc</h2>

          <ol className="process-grid">
            {PROCESS.map((step, i) => (
              <li className="process-step" key={step}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section testimonials">
        <div className="container">
          <h2 className="section-title">Khách hàng nói gì?</h2>

          <div className="testimonial-grid">
            {TESTIMONIALS.map((t) => (
              <figure className="testimonial-card" key={t.name}>
                <blockquote>
                  <p>“{t.quote}”</p>
                </blockquote>
                <figcaption>
                  <span className="avatar" aria-hidden="true">
                    {t.name.split(' ').pop().charAt(0)}
                  </span>
                  <span>
                    <strong>{t.name}</strong>
                    <small>{t.place}</small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="container">
          <h2>Bạn đang cần giải pháp cho nhà ở, kinh doanh hoặc công nghệ?</h2>
          <p>Nhắn Zalo hoặc để lại email bên dưới - chúng tôi sẽ liên hệ và tư vấn phù hợp nhất.</p>
          <a className="btn" href={ZALO_URL} target="_blank" rel="noopener noreferrer">
            Nhận tư vấn miễn phí
          </a>
        </div>
      </section>

      <section className="section faq">
        <div className="container">
          <h2 className="section-title">Câu hỏi thường gặp</h2>

          <div className="faq-list">
            {FAQ.map((item) => (
              <details className="faq-item" key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Subscribe />
      <FloatingContact zaloUrl={ZALO_URL} phone="0968922006" />
    </>
  );
};

export default IndexPage;