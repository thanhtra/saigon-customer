import InputField from 'components/common/form/InputField';
import Portal from 'components/common/portal';
import { createCustomerDemandPublic } from 'lib/api/customer-demand.api';
import { PHONE_REGEX, UserRole } from 'lib/constants/tech';
import { getDatetimeLocalPlusMinutes } from 'lib/utils/date';
import { handleApiError } from 'lib/utils/handleApiError';
import NProgress from 'nprogress';
import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import useLockBodyScroll from 'hooks/useLockBodyScroll';

// "YYYY-MM-DDTHH:mm" theo giờ máy, cùng định dạng với giá trị của datetime-local
const nowLocalString = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};

const validateNotPast = (value) =>
    !value || value >= nowLocalString() || 'Thời gian chọn không được ở quá khứ';

export default function DemandModal({
    open,
    onClose,
    onSuccess,
    label = 'phòng',
    placeholder = 'VD: Tìm phòng trọ Q.Gò Vấp, giá 3-4 triệu, có gác, cho nuôi mèo...',
    timeLabel = 'Thời gian vào ở'
}) {
    useLockBodyScroll(open);
    const { user } = useSelector((state) => state.users);

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({
        defaultValues: {
            customer_name: '',
            customer_phone: '',
            referrer_phone: '',
            viewing_at: '',
            customer_note: '',
        },
        mode: 'onBlur',
    });

    // Mỗi lần mở: reset form và tự điền theo vai trò người dùng
    useEffect(() => {
        if (!open) return;

        const baseValues = {
            customer_name: '',
            customer_phone: '',
            referrer_phone: '',
            viewing_at: getDatetimeLocalPlusMinutes(60),
            customer_note: '',
        };

        if (!user) {
            reset(baseValues);
            return;
        }

        const isConfirmedBroker = user.role === UserRole.Sale && user.is_ctv === true;

        const roleValueMap = {
            [UserRole.Tenant]: {
                customer_name: user.name || '',
                customer_phone: user.phone || '',
            },
            [UserRole.Sale]: isConfirmedBroker
                ? { referrer_phone: user.phone || '' }
                : {},
        };

        reset({
            ...baseValues,
            ...(roleValueMap[user.role] || {}),
        });
    }, [open, user, reset]);

    // Đóng bằng phím Esc + khóa cuộn nền khi modal mở
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e) => e.key === 'Escape' && onClose?.();
        document.addEventListener('keydown', onKeyDown);

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    const onSubmit = useCallback(
        async (data) => {
            NProgress.start();
            try {
                const referrerPhone = data.referrer_phone?.trim();

                const res = await createCustomerDemandPublic({
                    customer_name: data.customer_name.trim(),
                    customer_phone: data.customer_phone.trim(),
                    viewing_at: data.viewing_at,
                    customer_note: data.customer_note.trim(),
                    ...(referrerPhone && { referrer_phone: referrerPhone }),
                });

                if (res?.success) {
                    toast.success('Đã gửi yêu cầu! Hệ thống sẽ liên hệ sớm nhất.');
                    reset();
                    onClose?.();
                    onSuccess?.(res.result);
                } else {
                    toast.error('Gửi yêu cầu thất bại');
                }
            } catch (error) {
                handleApiError(error);
            } finally {
                NProgress.done();
            }
        },
        [onClose, onSuccess, reset]
    );

    if (!open) return null;

    return (
        <Portal>
            <div
                className="modal-overlay"
                onClick={(e) => {
                    e.stopPropagation();
                    onClose?.();
                }}
            >
                <div
                    className="modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="demand-modal-title"
                    onClick={(e) => e.stopPropagation()}
                >
                    <h3 className="modal-title" id="demand-modal-title">
                        {`Gửi yêu cầu tìm ${label}`}
                    </h3>

                    <p className="modal-notice">
                        <strong>Lưu ý:</strong> Hệ thống nhận tìm (mua hoặc cho thuê) nhà nguyên căn,
                        căn hộ dịch vụ (CHDV), phòng trọ, mặt bằng kinh doanh và văn
                        phòng tại khu vực TP.HCM.
                    </p>

                    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <div className="form-row">
                            <InputField
                                label="Tên liên hệ"
                                name="customer_name"
                                required
                                placeholder="Nhập tên"
                                control={control}
                                rules={{
                                    required: 'Vui lòng nhập tên',
                                    validate: (v) => v.trim() !== '' || 'Vui lòng nhập tên',
                                }}
                                error={errors.customer_name}
                            />

                            <InputField
                                label="Số điện thoại"
                                name="customer_phone"
                                required
                                placeholder="Nhập số điện thoại"
                                control={control}
                                rules={{
                                    required: 'Vui lòng nhập số điện thoại',
                                    pattern: {
                                        value: PHONE_REGEX,
                                        message: 'Số điện thoại chưa đúng',
                                    },
                                }}
                                error={errors.customer_phone}
                            />
                        </div>

                        <div className="form-row">
                            <InputField
                                label={timeLabel}
                                name="viewing_at"
                                type="datetime-local"
                                required
                                control={control}
                                rules={{
                                    required: 'Vui lòng chọn thời gian',
                                    validate: validateNotPast,
                                }}
                                error={errors.viewing_at}
                            />

                            <InputField
                                label="SĐT người giới thiệu (nếu có)"
                                name="referrer_phone"
                                placeholder="VD: 0909xxxxxx"
                                control={control}
                                rules={{
                                    pattern: {
                                        value: PHONE_REGEX,
                                        message: 'Số điện thoại chưa đúng',
                                    },
                                }}
                                error={errors.referrer_phone}
                            />
                        </div>

                        <div className="form-row inline textarea-input">
                            <InputField
                                label="Nhu cầu tìm"
                                name="customer_note"
                                type="textarea"
                                required
                                placeholder={placeholder}
                                control={control}
                                rules={{
                                    required: 'Vui lòng nhập nhu cầu',
                                    validate: (v) =>
                                        v.trim().length >= 10 ||
                                        'Vui lòng mô tả rõ hơn (ít nhất 10 ký tự)',
                                }}
                                error={errors.customer_note}
                            />
                        </div>

                        <div className="form-row inline m-action">
                            <button
                                type="button"
                                className="btn btn-border mr-20"
                                onClick={onClose}
                            >
                                Huỷ
                            </button>

                            <button type="submit" className="btn" disabled={isSubmitting}>
                                {isSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Portal>
    );
}