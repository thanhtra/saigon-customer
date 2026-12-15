import { useEffect } from 'react';

// Thêm class "is-visible" khi phần tử cuộn vào màn hình (chạy 1 lần).
const useReveal = (selector = '.reveal') => {
    useEffect(() => {
        const els = document.querySelectorAll(selector);
        if (!els.length) return undefined;

        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduce || !('IntersectionObserver' in window)) {
            els.forEach((el) => el.classList.add('is-visible'));
            return undefined;
        }

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [selector]);
};

export default useReveal;