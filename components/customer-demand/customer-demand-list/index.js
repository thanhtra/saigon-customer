import Pagination from 'components/common/pagination';
import { useEffect, useMemo, useState } from 'react';
import { buildPostText, copyText, normalizeDemand } from 'lib/utils/customer-demand';

const COPIED_RESET_MS = 2000;

const CustomerDemandList = ({
    user = {},
    demands = [],
    meta = null,
    loading = false,
    keyword = '',
    onSearch,
    onReload,
    onPageChange,
}) => {
    const [input, setInput] = useState(keyword);
    const [copiedId, setCopiedId] = useState(null);         // đã copy nội dung bài đăng
    const [copiedCodeId, setCopiedCodeId] = useState(null); // đã copy mã nhu cầu

    useEffect(() => {
        setInput(keyword);
    }, [keyword]);

    const items = useMemo(() => demands.map(normalizeDemand), [demands]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch?.(input.trim());
    };

    const handleCopy = async (d) => {
        if (await copyText(buildPostText(d, user.phone))) {
            setCopiedId(d.id);
            setTimeout(() => setCopiedId((cur) => (cur === d.id ? null : cur)), COPIED_RESET_MS);
        }
    };

    const handleCopyCode = async (d) => {
        if (!d.code) return;

        if (await copyText(String(d.code))) {
            setCopiedCodeId(d.id);
            setTimeout(() => setCopiedCodeId((cur) => (cur === d.id ? null : cur)), COPIED_RESET_MS);
        }
    };

    const handleReload = () => {
        setInput('');
        onReload?.();
    };

    return (
        <>
            <form className="demand-toolbar" onSubmit={handleSubmit}>
                <input
                    className="demand-search"
                    type="search"
                    placeholder="Tìm theo nội dung nhu cầu hoặc mã..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="btn-search" disabled={loading}>
                    Tìm kiếm
                </button>
                <button
                    type="button"
                    className={`btn-reload ${loading ? 'is-loading' : ''}`}
                    onClick={handleReload}
                    disabled={loading}
                >
                    {loading ? 'Đang tải...' : 'Tải lại'}
                </button>
            </form>

            {!loading && items.length === 0 && (
                <div className="demand-empty">
                    {keyword ? 'Không có nhu cầu khớp với từ khóa.' : 'Hiện chưa có nhu cầu nào cần tìm phòng.'}
                </div>
            )}

            {items.length > 0 && (
                <ul className="demand-list">
                    <li className="demand-head" aria-hidden="true">
                        <span>Mã</span>
                        <span>Ngày vào ở</span>
                        <span>Nhu cầu của khách</span>
                        <span />
                    </li>

                    {items.map((d) => {
                        const copied = copiedId === d.id;
                        const codeCopied = copiedCodeId === d.id;

                        return (
                            <li key={d.id} className="demand-item">
                                <div className="demand-cell demand-code" data-label="Mã">
                                    {d.code ? (
                                        <button
                                            type="button"
                                            className={`demand-code-btn ${codeCopied ? 'is-copied' : ''}`}
                                            onClick={() => handleCopyCode(d)}
                                            title="Bấm để copy mã"
                                            aria-label={`Copy mã nhu cầu ${d.code}`}
                                        >
                                            {codeCopied ? 'Đã copy' : d.code}
                                        </button>
                                    ) : (
                                        '—'
                                    )}
                                </div>

                                <div className="demand-cell demand-time" data-label="Ngày vào ở">
                                    {d.viewingAt || '—'}
                                </div>

                                <div
                                    className={`demand-cell demand-note ${d.note ? '' : 'is-empty'}`}
                                    data-label="Nhu cầu của khách"
                                >
                                    {d.note || 'Khách chưa ghi chú nhu cầu'}
                                </div>

                                <button
                                    type="button"
                                    className={`btn-copy-demand ${copied ? 'is-copied' : ''}`}
                                    onClick={() => handleCopy(d)}
                                    disabled={!d.note}
                                >
                                    {copied ? 'Đã copy' : 'Copy'}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            {meta && meta.itemCount > 0 && (
                <Pagination
                    currentPage={meta.page - 1}              // 0-based cho UI
                    totalCount={meta.itemCount}
                    pageSize={meta.size}
                    onPageChange={(pageIndex) =>
                        onPageChange?.(pageIndex + 1)         // trả về 1-based cho API
                    }
                />
            )}
        </>
    );
};

export default CustomerDemandList;