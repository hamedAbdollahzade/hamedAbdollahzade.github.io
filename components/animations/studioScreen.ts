import {studioPreview, studioSampleItems, type StudioSelection} from "@/data/projectStudio";
import type {Locale} from "@/lib/locale";

export function paintStudioScreen(canvas: HTMLCanvasElement, selection: StudioSelection, locale: Locale, mobile: boolean) {
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const {width: w, height: h} = canvas;
    const {project, feature, density} = selection;
    const preview = studioPreview(selection, locale);
    const fa = locale === "fa";
    const compact = density === "compact";
    const margin = w * (compact ? .044 : .072);
    const inner = w - margin * 2;
    const unit = w * (mobile ? .040 : .026);
    const currency = fa ? ["۱٬۴۸۰٬۰۰۰ تومان", "۱٬۹۵۰٬۰۰۰ تومان", "۲٬۸۰۰٬۰۰۰ تومان"] : ["$48", "$64", "$92"];

    function rect(x: number, y: number, width: number, height: number, color: string, radius = 0) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(fa ? w - x - width : x, y, width, height, radius);
        ctx.fill();
    }

    function text(value: string, x: number, y: number, size: number, color: string, weight = 600, maxWidth = inner) {
        ctx.fillStyle = color;
        ctx.direction = fa ? "rtl" : "ltr";
        ctx.textAlign = "start";
        ctx.textBaseline = "middle";
        ctx.font = `${weight} ${Math.round(size)}px Vazirmatn, sans-serif`;
        ctx.fillText(value, fa ? w - x : x, y, maxWidth);
    }

    function button(label: string, x: number, y: number) {
        const height = unit * 1.65;
        const width = Math.min(inner, unit * (mobile ? 10 : 9));
        rect(x, y, width, height, preview.accent, unit * .28);
        text(label, x + unit * .46, y + height / 2, unit * .8, preview.onAccent, 750, width - unit * .92);
    }

    rect(0, 0, w, h, preview.surface);
    rect(0, 0, w, h * .12, preview.ink);
    text(preview.brand, margin, h * .06, unit * 1.05, "#fff8ef", 850, inner * (mobile ? .69 : .48));
    if (mobile) {
        for (let i = 0; i < 3; i++) rect(w - margin - unit, h * .048 + i * unit * .24, unit, 2, "#fff8ef", 1);
    } else {
        text(preview.navigation, w * .67, h * .06, unit * .74, "#fff8ef", 650, w * .27);
    }

    const eyebrowY = h * (compact ? .16 : .18);
    const headlineSize = unit * (mobile ? 1.82 : 2);
    text(preview.feature, margin, eyebrowY, unit * .82, preview.ink, 650);
    text(preview.headline, margin, eyebrowY + headlineSize * .85, headlineSize, preview.ink, 860);
    button(preview.action, margin, eyebrowY + headlineSize * 1.43);

    const bodyY = h * (mobile ? (compact ? .34 : .40) : (compact ? .39 : .46));
    const gap = w * (compact ? .018 : .032);
    const items = studioSampleItems(selection, locale);

    if (project === "dashboard") {
        const chartHeight = h - bodyY - h * .075;
        rect(margin, bodyY, inner, chartHeight, "#ffffff", 12);
        if (feature === 0) {
            text(fa ? "عملکرد این هفته" : "This week’s performance", margin + unit, bodyY + unit, unit * .86, preview.ink, 750);
            [.32, .53, .43, .71, .62, .86].forEach((value, i) => {
                const bar = chartHeight * value * .56;
                rect(margin + inner * (.08 + i * .145), bodyY + chartHeight * .85 - bar, inner * .09, bar, preview.accent, 4);
            });
        } else {
            const row = chartHeight / 3;
            items.forEach((value, i) => {
                const y = bodyY + row * i;
                if (i) rect(margin + unit, y, inner - unit * 2, 1, preview.soft);
                text(value, margin + unit, y + row / 2, unit * .85, preview.ink, 700, inner * .52);
                const badgeWidth = unit * (mobile ? 3.5 : 4.3);
                const badgeX = margin + inner - badgeWidth - unit * .65;
                rect(badgeX, y + row / 2 - unit * .61, badgeWidth, unit * 1.22, preview.soft, 5);
                text(feature === 1 ? (fa ? "در پردازش" : "Processing") : `${i + 2}`, badgeX + unit * .36, y + row / 2, unit * .68, preview.ink, 650, badgeWidth - unit * .65);
            });
        }
        return;
    }

    const columns = mobile ? (compact ? 2 : 1) : 3;
    const visibleItems = mobile ? (compact ? 2 : 1) : 3;
    const tile = (inner - (columns - 1) * gap) / columns;
    const imageHeight = h * (mobile ? (compact ? .28 : .34) : (compact ? .33 : .29));
    items.slice(0, visibleItems).forEach((label, i) => {
        const x = margin + i * (tile + gap);
        const y = bodyY;
        rect(x, y, tile, imageHeight + unit * 2.45, "#ffffff", 10);
        rect(x, y, tile, imageHeight, i % 2 ? preview.accent : preview.soft, 10);

        if (project === "store") {
            const bagColor = i % 2 ? "#3d2620" : "#805140";
            const handleCenter = x + tile / 2;
            ctx.strokeStyle = bagColor;
            ctx.lineWidth = Math.max(2, tile * .018);
            ctx.beginPath();
            ctx.ellipse(fa ? w - handleCenter : handleCenter, y + imageHeight * .45, tile * .115, imageHeight * .18, 0, Math.PI, 0);
            ctx.stroke();
            rect(x + tile * .25, y + imageHeight * .44, tile * .5, imageHeight * .38, bagColor, unit * .28);
            rect(x + tile * .28, y + imageHeight * .55, tile * .44, Math.max(1, unit * .11), "#ce937877");
            rect(x + tile * .47, y + imageHeight * .54, tile * .06, imageHeight * .08, "#e1b186", 2);
        } else {
            const accent = i % 2 ? preview.onAccent : preview.accent;
            rect(x + tile * .16, y + imageHeight * .16, tile * .68, imageHeight * .67, preview.ink, 8);
            rect(x + tile * .21, y + imageHeight * .23, tile * .58, imageHeight * .09, accent, 4);
            rect(x + tile * .22, y + imageHeight * .41, tile * .23, imageHeight * .29, preview.accent, 4);
            rect(x + tile * .50, y + imageHeight * .42, tile * .2, imageHeight * .055, preview.soft, 2);
        }

        text(label, x + unit * .48, y + imageHeight + unit * .75, unit * .81, preview.ink, 750, tile - unit);
        const detail = project === "store" ? currency[i] : (fa ? "مطالعهٔ پروژه" : "Case study");
        text(detail, x + unit * .48, y + imageHeight + unit * 1.65, unit * .69, preview.ink, 500, tile - unit);
    });
}
