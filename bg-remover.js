export function initTool(container, core) {
    const { showToast, triggerDownload } = core;
    container.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="space-y-4">
                <label class="block p-5 border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-xl text-center cursor-pointer">
                    <input type="file" id="bgFile" accept="image/*" class="hidden">
                    <p class="text-sm font-medium">Upload Image</p>
                </label>
                <div>
                    <label class="text-xs font-medium">Mode</label>
                    <select id="bgMode" class="w-full mt-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm">
                        <option value="magic">Magic Wand (Connected BG)</option>
                        <option value="click">Global Color Remove</option>
                        <option value="erase">Erase Brush</option>
                        <option value="restore">Restore Brush</option>
                    </select>
                </div>
                <div>
                    <label class="text-xs font-medium">Tolerance / Brush: <span id="bgVal">35</span></label>
                    <input type="range" id="bgRange" min="5" max="150" value="35" class="w-full mt-1">
                </div>
                <button type="button" id="bgAiBtn" class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold">AI Smart Cutout (Optional)</button>
                <div class="grid grid-cols-2 gap-2">
                    <button type="button" id="bgReset" class="py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm">Reset</button>
                    <button type="button" id="bgDownload" class="py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold">Download PNG</button>
                </div>
                <p id="bgStatus" class="text-xs text-slate-500 break-words"></p>
            </div>
            <div class="lg:col-span-2 checkerboard rounded-xl border border-slate-200 dark:border-zinc-800 flex items-center justify-center min-h-[340px] p-4 overflow-auto">
                <canvas id="bgCanvas" class="max-w-full max-h-[480px] cursor-crosshair rounded"></canvas>
            </div>
        </div>
    `;

    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    const origCanvas = document.createElement('canvas');
    let currentFile = null;
    let drawing = false;

    document.getElementById('bgRange').oninput = (e) => {
        document.getElementById('bgVal').textContent = e.target.value;
    };

    document.getElementById('bgFile').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        currentFile = file;
        const img = new Image();
        img.onload = () => {
            canvas.width = origCanvas.width = img.width;
            canvas.height = origCanvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            origCanvas.getContext('2d').drawImage(img, 0, 0);
            document.getElementById('bgStatus').textContent = 'Ready. Click connected background or use brushes.';
        };
        img.src = URL.createObjectURL(file);
    };

    function getPos(e) {
        const r = canvas.getBoundingClientRect();
        return {
            x: Math.floor((e.clientX - r.left) * (canvas.width / r.width)),
            y: Math.floor((e.clientY - r.top) * (canvas.height / r.height))
        };
    }

    function floodRemove(startX, startY, tol) {
        const w = canvas.width, h = canvas.height;
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const visited = new Uint8Array(w * h);
        const stack = [startY * w + startX];
        const sIdx = (startY * w + startX) * 4;
        const [r0, g0, b0] = [d[sIdx], d[sIdx + 1], d[sIdx + 2]];

        while (stack.length) {
            const p = stack.pop();
            if (visited[p]) continue;
            visited[p] = 1;
            const i = p * 4;
            if (Math.hypot(d[i] - r0, d[i + 1] - g0, d[i + 2] - b0) <= tol) {
                d[i + 3] = 0;
                const x = p % w, y = (p - x) / w;
                if (x > 0) stack.push(p - 1);
                if (x < w - 1) stack.push(p + 1);
                if (y > 0) stack.push(p - w);
                if (y < h - 1) stack.push(p + w);
            }
        }
        ctx.putImageData(imgData, 0, 0);
    }

    canvas.onmousedown = (e) => {
        if (!origCanvas.width) return;
        const mode = document.getElementById('bgMode').value;
        const val = parseInt(document.getElementById('bgRange').value, 10);
        const { x, y } = getPos(e);

        if (mode === 'magic') {
            floodRemove(x, y, val);
            showToast('Connected background removed');
        } else if (mode === 'click') {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const d = imgData.data;
            const idx = (y * canvas.width + x) * 4;
            const [r0, g0, b0] = [d[idx], d[idx + 1], d[idx + 2]];
            for (let i = 0; i < d.length; i += 4) {
                if (Math.hypot(d[i] - r0, d[i + 1] - g0, d[i + 2] - b0) <= val) d[i + 3] = 0;
            }
            ctx.putImageData(imgData, 0, 0);
            showToast('Color removed');
        } else {
            drawing = true;
            paint(e);
        }
    };

    canvas.onmousemove = (e) => { if (drawing) paint(e); };
    window.addEventListener('mouseup', () => { drawing = false; });

    function paint(e) {
        const mode = document.getElementById('bgMode').value;
        const radius = Math.max(4, parseInt(document.getElementById('bgRange').value, 10) / 2);
        const { x, y } = getPos(e);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        if (mode === 'erase') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0,0,0,1)';
            ctx.fill();
        } else {
            ctx.clip();
            ctx.drawImage(origCanvas, 0, 0);
        }
        ctx.restore();
    }

    document.getElementById('bgAiBtn').onclick = async () => {
        if (!currentFile) return showToast('Upload an image first');
        const st = document.getElementById('bgStatus');
        st.textContent = 'Loading AI model...';
        try {
            const mod = await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.4.5/+esm');
            const blob = await mod.removeBackground(currentFile);
            const img = new Image();
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                st.textContent = 'AI cutout complete.';
                showToast('AI background removed');
            };
            img.src = URL.createObjectURL(blob);
        } catch (err) {
            const reason = err && err.message ? err.message : 'CDN blocked';
            st.textContent = `AI unavailable (${reason}). Use Magic Wand or Brush.`;
            showToast('AI cutout unavailable');
        }
    };

    document.getElementById('bgReset').onclick = () => {
        if (origCanvas.width) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(origCanvas, 0, 0);
        }
    };

    document.getElementById('bgDownload').onclick = () => {
        if (!origCanvas.width) return showToast('Upload an image first');
        canvas.toBlob((blob) => blob && triggerDownload(blob, 'cutout.png', 'bgStatus'), 'image/png');
    };
}
