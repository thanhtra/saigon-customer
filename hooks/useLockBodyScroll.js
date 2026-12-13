import { useEffect } from 'react';

let lockCount = 0;
let saved = null;

export default function useLockBodyScroll(locked) {
    useEffect(() => {
        if (!locked) return;

        const body = document.body;

        if (lockCount === 0) {
            const scrollY = window.scrollY;
            saved = {
                scrollY,
                position: body.style.position,
                top: body.style.top,
                left: body.style.left,
                right: body.style.right,
                width: body.style.width,
                overflow: body.style.overflow,
            };

            body.style.position = 'fixed';
            body.style.top = `-${scrollY}px`;
            body.style.left = '0';
            body.style.right = '0';
            body.style.width = '100%';
            body.style.overflow = 'hidden';
        }

        lockCount += 1;

        return () => {
            lockCount -= 1;
            if (lockCount > 0 || !saved) return;

            body.style.position = saved.position;
            body.style.top = saved.top;
            body.style.left = saved.left;
            body.style.right = saved.right;
            body.style.width = saved.width;
            body.style.overflow = saved.overflow;
            window.scrollTo(0, saved.scrollY);
            saved = null;
        };
    }, [locked]);
}