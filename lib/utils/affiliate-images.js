import fs from 'fs';
import path from 'path';

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;

// Fisher-Yates: xáo đều, không làm thay đổi mảng gốc
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * Xáo thứ tự danh mục, mỗi danh mục chọn ngẫu nhiên 1 ảnh trong
 * public/affiliate/<folder>. Thư mục trống/không tồn tại thì dùng cat.image.
 * `limit` (tùy chọn): chỉ lấy N danh mục đầu sau khi xáo.
 */
export function getRandomCategoryImages(categories, { baseDir = 'affiliate', limit } = {}) {
    const list = shuffle(categories).map((cat) => {
        let image = cat.image ?? null; // Next không serialize được undefined

        try {
            const dir = path.join(process.cwd(), 'public', baseDir, cat.folder);
            const files = fs.readdirSync(dir).filter((f) => IMAGE_EXT.test(f));

            if (files.length) {
                const pick = files[Math.floor(Math.random() * files.length)];
                image = `/${baseDir}/${cat.folder}/${encodeURIComponent(pick)}`;
            }
        } catch {
            // thư mục chưa có -> dùng ảnh dự phòng
        }

        return { ...cat, image };
    });

    return limit ? list.slice(0, limit) : list;
}