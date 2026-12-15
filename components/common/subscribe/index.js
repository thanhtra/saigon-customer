import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { updateUser } from 'lib/api/user.api';
import NProgress from 'nprogress'
import { useState } from 'react'

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i

const Subscribe = () => {
    const { user } = useSelector(state => state.users)
    const [loading, setLoading] = useState(false)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues: { email: '' }
    })

    const onSubmit = async (data) => {
        if (!user?.id) {
            toast.error('Vui lòng đăng nhập để đăng ký nhận tin.')
            return
        }

        setLoading(true)
        NProgress.start()

        try {
            const res = await updateUser({ id: user.id, email: data.email })

            if (res?.success) {
                toast.success('Đăng ký nhận tin thành công!')
                reset()
            } else {
                toast.error('Đăng ký thất bại, vui lòng thử lại.')
            }
        } catch (error) {
            toast.error('Có lỗi xảy ra, vui lòng thử lại.')
        } finally {
            setLoading(false)
            NProgress.done()
        }
    }

    return (
        <section className="subscribe-section container" id="contact">
            <div
                className="subscribe-box"
                style={{ backgroundImage: 'url(/images/subscribe.jpg)' }}
            >
                <div className="subscribe-content">
                    <h2>Nhận tin BĐS Gò Vấp sớm nhất</h2>
                    <p>Nhà phố chính chủ • Phòng trọ mới • Tool & dịch vụ BĐS hữu ích</p>

                    <form
                        className="subscribe-form"
                        onSubmit={handleSubmit(onSubmit)}
                        autoComplete="on"
                        noValidate
                    >
                        <div className="field">
                            <div className="input-group">
                                <label htmlFor="subscribe-email" className="sr-only">
                                    Email của bạn
                                </label>
                                <i className="icon-send" aria-hidden="true"></i>
                                <input
                                    id="subscribe-email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    placeholder="Nhập email của bạn"
                                    aria-invalid={errors.email ? 'true' : 'false'}
                                    aria-describedby={errors.email ? 'subscribe-email-error' : undefined}
                                    disabled={loading}
                                    {...register('email', {
                                        required: 'Vui lòng nhập email',
                                        pattern: { value: EMAIL_PATTERN, message: 'Email không hợp lệ' }
                                    })}
                                />
                            </div>

                            {errors.email && (
                                <p id="subscribe-email-error" className="message-error" role="alert">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Đang đăng ký...' : 'Đăng ký nhận tin'}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Subscribe
