import 'assets/css/main.scss';
import Layout from 'components/common/layout-main';
import { wrapper } from 'lib/store';
import Head from 'next/head';
import Router from 'next/router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PersistGate } from 'redux-persist/integration/react';
import AuthInitializer from 'components/auth/AuthInitializer';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';

NProgress.configure({ easing: 'ease', showSpinner: false });

function MyApp({ Component, ...rest }) {
    const { store, props } = wrapper.useWrappedStore(rest);
    const { pageProps } = props;

    useEffect(() => {
        const start = () => NProgress.start();
        const done = () => NProgress.done();

        Router.events.on('routeChangeStart', start);
        Router.events.on('routeChangeComplete', done);
        Router.events.on('routeChangeError', done);

        return () => {
            Router.events.off('routeChangeStart', start);
            Router.events.off('routeChangeComplete', done);
            Router.events.off('routeChangeError', done);
        };
    }, []);

    const content = (
        <AuthInitializer>
            <Layout>
                <ToastContainer autoClose={2000} />
                <Component {...pageProps} />
            </Layout>
        </AuthInitializer>
    );

    const isServer = typeof window === 'undefined';

    return (
        <>
            <Head>
                <title>Tìm một nơi ở tốt</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />

                <meta key="og:type" property="og:type" content="website" />
                <meta key="og:title" property="og:title" content="Bất động sản Sài Gòn - Mua bán & Cho thuê" />
                <meta key="og:description" property="og:description" content="Nền tảng mua bán, cho thuê nhà phố và phòng trọ tại Sài Gòn. Minh bạch - Uy tín - Hiệu quả." />
                <meta key="og:image" property="og:image" content="https://tratimnha.com/og/home.jpg" />
                <meta key="og:site_name" property="og:site_name" content="Bất động sản Sài Gòn" />
                <meta key="og:locale" property="og:locale" content="vi_VN" />
            </Head>

            <Provider store={store}>
                {isServer ? (
                    content
                ) : (
                    <PersistGate persistor={store.__persistor} loading={content}>
                        {content}
                    </PersistGate>
                )}
            </Provider>
        </>
    );
}

export default MyApp;