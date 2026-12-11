
import Breadcrumb from 'components/common/breadcrumb';
import CustomerDemandList from 'components/customer-demand/customer-demand-list';
import { getCustomerDemands } from 'lib/api/customer-demand.api';
import { PageUrl, UserRole } from 'lib/constants/tech';
import { COMMON_URL_REDIRECT_LOGIN } from 'lib/store/type/common-type';
import { useRouter } from 'next/router';
import NProgress from 'nprogress';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const PAGE_SIZE = 10;

const CustomerDemandPage = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.users);

    const [demands, setDemands] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(true);
    const [reloadKey, setReloadKey] = useState(0);

    const isAdmin = user?.role === UserRole.Admin;
    const isSales = user?.role === UserRole.Sale;
    const hasAccess = isAdmin || isSales;
    const userId = user?.id;


    useEffect(() => {
        if (!router.isReady) return;

        // Chưa đăng nhập
        if (!userId) {
            window.location.replace(PageUrl.Login);
            return;
        }

        // Không phải Admin hoặc Sales
        if (!hasAccess) {
            toast.error('Bạn không có quyền truy cập trang này');

            window.location.replace('/');
            return;
        }

        dispatch({
            type: COMMON_URL_REDIRECT_LOGIN,
            payload: ''
        });

    }, [router.isReady, userId, hasAccess, dispatch]);

    /* ===============================
     * FETCH DATA
     * =============================== */
    const fetchDemands = useCallback(async () => {
        if (!hasAccess) return;

        try {
            NProgress.start();
            setLoading(true);

            const payload = {
                size: PAGE_SIZE,
                is_pagin: true,
                page,
                ...(keyword && { key_search: keyword }),
            };

            const res = await getCustomerDemands(payload);

            if (res?.success) {
                const { data, meta } = res.result;
                setDemands(data ?? []);
                setMeta(meta ?? null);
            } else {
                toast.error('Có lỗi xảy ra');
            }
        } catch {
            toast.error('Có lỗi xảy ra');
        } finally {
            setLoading(false);
            NProgress.done();
        }
    }, [page, keyword, reloadKey, hasAccess]);

    useEffect(() => {
        if (!userId || !hasAccess) return;
        fetchDemands();
    }, [userId, hasAccess, fetchDemands]);

    /* ===============================
     * HANDLERS
     * =============================== */
    const handleSearch = useCallback((k) => {
        setKeyword(k);
        setPage(1);
    }, []);

    const handleReload = useCallback(() => {
        setKeyword('');
        setPage(1);
        setReloadKey((n) => n + 1);
    }, []);

    const changePage = useCallback((nextPage) => {
        setPage((prev) => (prev === nextPage ? prev : nextPage));
    }, []);

    // Không render nội dung khi chưa xác thực quyền
    if (!router.isReady || !userId || !hasAccess) {
        return null;
    }

    return (
        <section className="container customer-demand-page">
            <div className="page-head">
                <Breadcrumb
                    menu={PageUrl.Rental}
                    title={`Nhu cầu tìm phòng của khách (${meta?.itemCount ?? 0})`}
                />
            </div>

            <CustomerDemandList
                user={user}
                demands={demands}
                meta={meta}
                loading={loading}
                keyword={keyword}
                onSearch={handleSearch}
                onReload={handleReload}
                onPageChange={changePage}
            />
        </section>
    );
};

export default CustomerDemandPage;
