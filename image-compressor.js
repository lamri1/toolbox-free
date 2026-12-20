export function initTool(container, core) {
    const { showToast, triggerDownload, formatBytes } = core;
    container.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="space-y-4">
                <label class="block p-5 border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-xl text-center cursor-pointer">
                    <input type="file" id="compFile" accept="image/*" class="hidden">
                    <p class="text-sm font-medium">Upload Image</p>
                </label>
                <select id="compFmt" class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm">
                    <option value="image/jpeg">JPEG (.jpg)</option>
                    <option value="image/webp">WebP (.webp)</option>
                    <option value="image/png">PNG (.png)</option>
                </select>
                <div>
                    <label class="text-xs font-medium">Quality: <span id="compQVal">80</span>%</label>
                    <input type="range" id="compQ" min="10" max="100" value="80" class="w-full mt-1">
                </div>
                <div>
                    <label class="text-xs font-medium">Compare Slider: <span id="compSplitVal">50</span>%</label>
                    <input type="range" id="compSplit" min="0" max="100" value="50" class="w-full mt-1">
                </div>
                <button type="button" id="compDl" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold">Download Compressed</button>
                <p id="compStats" class="text-xs text-slate-500"></p>
                <p id="compStatus" class="text-xs text-slate-500"></p>
            </div>
            <div class="lg:col-span-2 checkerboard rounded-xl border border-slate-200 dark:border-zinc-800 flex items-center justify-center min-h-[320px] p-4">
                <canvas id="compCanvas" class="max-w-full max-h-[460px] rounded"></canvas>
            </div>
        </div>
    `;
    let img = null, origBytes = 0, lastBlob = null, compUrl = '';
    const canvas = document.getElementById('compCanvas');
    const ctx = canvas.getContext('2d');

    function drawCompare() {
        if (!img || !compUrl) return;
        const cImg = new Image();
        cImg.onload = () => {
            const split = parseInt(document.getElementById('compSplit').value, 10) / 100;
            document.getElementById('compSplitVal').textContent = Math.round(split * 100);
            canvas.width = img.width; canvas.height = img.height;
            ctx.drawImage(cImg, 0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, canvas.width * split, canvas.height);
            ctx.clip();
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            ctx.restore();
            ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(canvas.width * split, 0); ctx.lineTo(canvas.width * split, canvas.height); ctx.stroke();
        };
        cImg.src = compUrl;
    }

    function process() {
        if (!img) return;
        const fmt = document.getElementById('compFmt').value;
        const q = parseInt(document.getElementById('compQ').value, 10) / 100;
        document.getElementById('compQVal').textContent = Math.round(q * 100);
        const off = document.createElement('canvas');
        off.width = img.width; off.height = img.height;
        off.getContext('2d').drawImage(img, 0, 0);
        off.toBlob((blob) => {
            if (!blob) return;
            lastBlob = blob;
            if (compUrl) URL.revokeObjectURL(compUrl);
            compUrl = URL.createObjectURL(blob);
            const saved = origBytes ? (((origBytes - blob.size) / origBytes) * 100).toFixed(1) : 0;
            document.getElementById('compStats').textContent = `Original: ${formatBytes(origBytes)} → Output: ${formatBytes(blob.size)} (${saved}% saved)`;
            drawCompare();
        }, fmt, fmt === 'image/png' ? undefined : q);
    }

    document.getElementById('compFile').onchange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        origBytes = f.size;
        const im = new Image();
        im.onload = () => { img = im; process(); };
        im.src = URL.createObjectURL(f);
    };
    document.getElementById('compFmt').onchange = process;
    document.getElementById('compQ').oninput = process;
    document.getElementById('compSplit').oninput = drawCompare;
    document.getElementById('compDl').onclick = () => {
        if (!lastBlob) return showToast('Upload an image first');
        const ext = lastBlob.type.includes('png') ? 'png' : lastBlob.type.includes('webp') ? 'webp' : 'jpg';
        triggerDownload(lastBlob, `compressed.${ext}`, 'compStatus');
    };
}
