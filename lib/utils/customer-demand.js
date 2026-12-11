export const formatViewingAt = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
    return m ? `${m[3]}-${m[2]}-${m[1]}` : v || '';
};

export const normalizeDemand = (item) => ({
    id: item.booking_code,
    code: item.booking_code,
    note: (item.customer_note || '').trim(),
    viewingAt: formatViewingAt(item.viewing_at),
});

export const buildPostText = (d, phone) => {
    const lines = ['Em cần tìm phòng với nhu cầu là:', `${d.note}`, `${d.code}`];
    lines.push('', `Anh chị "chủ nhà" có phòng gửi em thông tin qua dalo này nhé ạ ${phone}`);
    return lines.join('\n');
};

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    }
};