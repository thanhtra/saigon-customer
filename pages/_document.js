import Document, { Html, Head, Main, NextScript } from 'next/document';

export default class CustomDocument extends Document {
  render() {
    return (
      <Html lang="vi">
        <Head>
          <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="robots" content="index, follow" />
          <meta property="fb:app_id" content="588186160811740" />
          <link rel="icon" href="/favicon.ico" />
        </Head>

        <body>
          <h1 hidden>Bất động sản Sài Gòn</h1>
          <h2 hidden>Mua bán - Cho thuê nhà phố và phòng trọ</h2>

          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

