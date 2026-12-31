
import Portal from 'components/common/portal';
import { CustomerTypeOptions, FieldCooperationLabels } from 'lib/constants/data';
import useLockBodyScroll from 'hooks/useLockBodyScroll';
import { useEffect, useState } from 'react';

const getHouseNumber = (address = '') => {
    const match = address
        .normalize('NFC')
        .match(/^\s*(?:số\s*(?:nhà\s*)?)?(\d+[a-z]?(?:[\/-]\d+[a-z]?)*)/i);

    return match ? match[1] : '';
};

export default function PopupContact({ isShow, hideModal, contact, roomLink }) {
    useLockBodyScroll(isShow);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        setCopied(false);
    }, [isShow, roomLink]);

    const [copiedNumber, setCopiedNumber] = useState(false);
    const houseNumber = getHouseNumber(contact?.address_detail);

    useEffect(() => {
        setCopiedNumber(false);
    }, [isShow, contact?.address_detail]);

    const handleCopyHouseNumber = async () => {
        if (!houseNumber) return;

        try {
            await navigator.clipboard.writeText(houseNumber);
            setCopiedNumber(true);
        } catch {
            window.prompt('Sao chép số nhà:', houseNumber);
        }
    };

    if (!isShow) return null;

    const phone = contact?.phone || '';
    const zaloLink = phone ? `https://zalo.me/${phone}` : '';

    const message = `Anh chị ơi, phòng này còn trống không ạ? Anh chị còn phòng trống ở đâu gửi em thông tin luôn nhé!\n${roomLink || ''}`;

    const handleCopyMessage = async () => {
        try {
            await navigator.clipboard.writeText(message);
            setCopied(true);
        } catch {
            // Trình duyệt chặn clipboard: hiện hộp thoại để copy tay
            window.prompt('Sao chép nội dung tin nhắn:', message);
        }
    };



    const collaboratorTypeText = CustomerTypeOptions[contact?.type] || (contact?.type ? String(contact.type) : '---');

    const fieldText = FieldCooperationLabels[contact?.field_cooperation] ||
        (contact?.field_cooperation ? String(contact.field_cooperation) : '---');

    const isCollabActive = contact?.collaborator_active === true;
    const isUserActive = contact?.user_active === true;
    const isBlacklisted = contact?.collaborator_is_blacklisted === true;

    return (
        <Portal>
            <div className="contact-modal-overlay" onClick={hideModal}>
                <div className="contact-modal" onClick={(e) => e.stopPropagation()}>
                    {/* HEADER */}
                    <div className="contact-modal-header">
                        <div className="header-left">
                            <div className="avatar">
                                {(contact?.name?.[0] || 'U').toUpperCase()}
                            </div>

                            <div className="header-info">
                                <div className="title">Thông tin chủ nhà</div>
                                <div className="name">{contact?.name || '---'}</div>

                                <div className="badges">
                                    <span className={`badge ${isCollabActive ? 'success' : 'muted'}`}>
                                        {isCollabActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                                    </span>

                                    <span className={`badge ${isUserActive ? 'info' : 'muted'}`}>
                                        {isUserActive ? 'User Active' : 'User Disabled'}
                                    </span>

                                    {isBlacklisted && <span className="badge danger">Blacklist</span>}
                                </div>
                            </div>
                        </div>

                        <button className="btn-close" onClick={hideModal} type="button">
                            ✕
                        </button>
                    </div>

                    {/* BODY */}
                    <div className="contact-modal-body">
                        <div className="contact-grid">
                            <div className="contact-row">
                                <span className="label">👤 Người đăng</span>
                                <span className="value">{contact?.name || '---'}</span>
                            </div>

                            <div className="contact-row">
                                <span className="label">📞 Số điện thoại</span>
                                <span className="value">{phone || '---'}</span>
                            </div>

                            {!!contact?.email && (
                                <div className="contact-row">
                                    <span className="label">📧 Email</span>
                                    <span className="value">{contact.email}</span>
                                </div>
                            )}

                            {!!contact?.address_detail && (
                                <div
                                    className="contact-row full"
                                    onClick={handleCopyHouseNumber}
                                    style={{ cursor: houseNumber ? 'pointer' : 'default' }}
                                    title={houseNumber ? `Bấm để sao chép số ${houseNumber}` : undefined}
                                >
                                    <span className="label">📍 Địa chỉ thực tế</span>
                                    <span className="value">
                                        {contact.address_detail}
                                        {houseNumber && (copiedNumber ? ` ✅ Đã sao chép` : ' 📋')}
                                    </span>
                                </div>
                            )}

                            {!!contact?.address_detail_display && (
                                <div className="contact-row full">
                                    <span className="label">📍 Địa chỉ hiển thị</span>
                                    <span className="value">{contact.address_detail_display}</span>
                                </div>
                            )}

                            <div className="contact-row">
                                <span className="label">🏷 Loại</span>
                                <span className="value">{collaboratorTypeText}</span>
                            </div>

                            <div className="contact-row">
                                <span className="label">🤝 Lĩnh vực</span>
                                <span className="value">{fieldText}</span>
                            </div>

                            <div className="contact-row full note">
                                <span className="label">📝 Ghi chú tài khoản</span>
                                <span className="value">{contact.user_note || "-"}</span>
                            </div>

                            <div className="contact-row full note">
                                <span className="label">📝 Ghi chú hợp tác</span>
                                <span className="value">{contact.collaborator_note || "-"}</span>
                            </div>


                            <div className="contact-row full note">
                                <span className="label">📝 Hoa hồng</span>
                                <span className="value">{contact.commission || "-"}</span>
                            </div>
                        </div>

                        <div className="contact-actions">
                            <button
                                type="button"
                                className={`btn-action copy ${roomLink ? '' : 'disabled'}`}
                                onClick={handleCopyMessage}
                                disabled={!roomLink}
                            >
                                {copied ? '✅ Đã sao chép' : '📋 Hỏi phòng'}
                            </button>
                            <a
                                className={`btn-action call ${phone ? '' : 'disabled'}`}
                                href={phone ? `tel:${phone}` : '#'}
                                onClick={(e) => {
                                    if (!phone) e.preventDefault();
                                }}
                            >
                                📞 Gọi ngay
                            </a>

                            <a
                                className={`btn-action zalo ${phone ? '' : 'disabled'}`}
                                href={phone ? zaloLink : '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                    if (!phone) e.preventDefault();
                                }}
                            >
                                💬 Zalo
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </Portal>
    );
}
