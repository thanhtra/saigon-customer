const PhoneIcon = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" />
    </svg>
);

const FloatingContact = ({ zaloUrl, phone }) => (
    <div className="floating-contact">
        <a
            className="fc-btn fc-zalo"
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nhắn Zalo tư vấn"
        >
            Zalo
        </a>
        <a className="fc-btn fc-phone" href={`tel:${phone}`} aria-label={`Gọi ${phone}`}>
            <PhoneIcon />
        </a>
    </div>
);

export default FloatingContact;