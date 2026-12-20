export function initTool(container, core) {
    const { triggerDownload } = core;
    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div class="space-y-4">
                <input type="text" id="qrText" value="https://lamri1.github.io/toolbox-free/" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm">
                <div class="flex gap-4 items-center">
                    <input type="color" id="qrFg" value="#000000" class="w-12 h-9 rounded">
                    <input type="color" id="qrBg" value="#ffffff" class="w-12 h-9 rounded">
                    <select id="qrEc" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm">
                        <option value="M">ECC: M</option><option value="L">L</option><option value="Q">Q</option><option value="H">H</option>
                    </select>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button type="button" id="qrPng" class="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold">Download PNG</button>
                    <button type="button" id="qrSvg" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm font-semibold">Download SVG</button>
                </div>
                <p id="qrStatus" class="text-xs text-slate-500"></p>
            </div>
            <div id="qrBox" class="p-4 bg-white rounded-xl border w-fit mx-auto"></div>
        </div>
    `;
    const levelMap = { L: QRCode.CorrectLevel.L, M: QRCode.CorrectLevel.M, Q: QRCode.CorrectLevel.Q, H: QRCode.CorrectLevel.H };
    function build() {
        const box = document.getElementById('qrBox');
        box.innerHTML = '';
        new QRCode(box, {
            text: document.getElementById('qrText').value || 'https://lamri1.github.io/toolbox-free/',
            width: 220, height: 220,
            colorDark: document.getElementById('qrFg').value,
            colorLight: document.getElementById('qrBg').value,
            correctLevel: levelMap[document.getElementById('qrEc').value]
        });
    }
    ['qrText', 'qrFg', 'qrBg', 'qrEc'].forEach(id => document.getElementById(id).oninput = build);
    document.getElementById('qrPng').onclick = () => {
        const c = document.querySelector('#qrBox canvas');
        if (c) c.toBlob(b => b && triggerDownload(b, 'qrcode.png', 'qrStatus'), 'image/png');
    };
    document.getElementById('qrSvg').onclick = () => {
        const c = document.querySelector('#qrBox canvas');
        if (!c) return;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}"><image href="${c.toDataURL('image/png')}" width="${c.width}" height="${c.height}"/></svg>`;
        triggerDownload(new Blob([svg], { type: 'image/svg+xml' }), 'qrcode.svg', 'qrStatus');
    };
    build();
}
