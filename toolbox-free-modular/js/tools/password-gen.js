export function initTool(container, core) {
    const { showToast, triggerDownload } = core;
    container.innerHTML = `
        <div class="max-w-xl space-y-4">
            <div class="flex gap-2">
                <input type="text" id="pwOut" readonly class="flex-1 px-4 py-3 rounded-xl bg-slate-100 dark:bg-zinc-950 font-mono text-sm">
                <button type="button" id="pwCopy" class="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-semibold">Copy</button>
            </div>
            <p id="pwEntropy" class="text-xs font-medium text-emerald-500"></p>
            <input type="range" id="pwLen" min="8" max="64" value="20" class="w-full">
            <div class="flex flex-wrap gap-2">
                <button type="button" id="pwGen" class="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold">Regenerate</button>
                <button type="button" id="pwBulk" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm font-semibold">Download 10 Passwords (.txt)</button>
            </div>
            <p id="pwStatus" class="text-xs text-slate-500"></p>
        </div>
    `;
    const pool = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+';
    const make = (len) => {
        const arr = new Uint32Array(len);
        crypto.getRandomValues(arr);
        return Array.from(arr, n => pool[n % pool.length]).join('');
    };
    const gen = () => {
        const len = parseInt(document.getElementById('pwLen').value, 10);
        document.getElementById('pwOut').value = make(len);
        document.getElementById('pwEntropy').textContent = `Length: ${len} chars • Approx. Entropy: ${(len * Math.log2(pool.length)).toFixed(1)} bits`;
    };
    document.getElementById('pwLen').oninput = gen;
    document.getElementById('pwGen').onclick = gen;
    document.getElementById('pwCopy').onclick = () => { navigator.clipboard?.writeText(document.getElementById('pwOut').value); showToast('Copied'); };
    document.getElementById('pwBulk').onclick = () => {
        const len = parseInt(document.getElementById('pwLen').value, 10);
        const list = Array.from({ length: 10 }, () => make(len)).join('\n');
        triggerDownload(new Blob([list], { type: 'text/plain' }), 'passwords.txt', 'pwStatus');
    };
    gen();
}
