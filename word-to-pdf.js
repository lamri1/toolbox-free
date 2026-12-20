export function initTool(container, core) {
    const { showToast } = core;

    const win11WordIcon = `
        <svg viewBox="0 0 64 64" class="w-14 h-14 shrink-0 drop-shadow-sm" aria-label="Windows 11 Word Icon">
            <defs>
                <linearGradient id="w11PageBg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#eff6ff"/>
                </linearGradient>
                <linearGradient id="w11BlueCard" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#3b82f6"/>
                    <stop offset="100%" stop-color="#1d4ed8"/>
                </linearGradient>
            </defs>
            <rect x="18" y="8" width="36" height="48" rx="8" fill="url(#w11PageBg)" stroke="#bfdbfe" stroke-width="1.5"/>
            <rect x="33" y="18" width="14" height="3.5" rx="1.75" fill="#93c5fd"/>
            <rect x="33" y="27" width="12" height="3.5" rx="1.75" fill="#cbd5e1"/>
            <rect x="33" y="36" width="14" height="3.5" rx="1.75" fill="#cbd5e1"/>
            <rect x="33" y="45" width="9" height="3.5" rx="1.75" fill="#e2e8f0"/>
            <rect x="8" y="15" width="28" height="34" rx="8" fill="url(#w11BlueCard)"/>
            <rect x="9" y="16" width="26" height="32" rx="7" fill="none" stroke="#ffffff" stroke-opacity="0.35"/>
            <text x="22" y="39" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800" font-family="Segoe UI, Inter, sans-serif">W</text>
        </svg>
    `;

    const win11PdfIcon = `
        <svg viewBox="0 0 64 64" class="w-14 h-14 shrink-0 drop-shadow-sm" aria-label="Windows 11 PDF Icon">
            <defs>
                <linearGradient id="w11PdfPage" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#fff1f2"/>
                </linearGradient>
                <linearGradient id="w11RedCard" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#fb7185"/>
                    <stop offset="100%" stop-color="#e11d48"/>
                </linearGradient>
            </defs>
            <rect x="18" y="8" width="36" height="48" rx="8" fill="url(#w11PdfPage)" stroke="#fecdd3" stroke-width="1.5"/>
            <rect x="35" y="18" width="12" height="3.5" rx="1.75" fill="#fda4af"/>
            <rect x="35" y="27" width="11" height="3.5" rx="1.75" fill="#cbd5e1"/>
            <rect x="35" y="36" width="12" height="3.5" rx="1.75" fill="#cbd5e1"/>
            <rect x="35" y="45" width="8" height="3.5" rx="1.75" fill="#e2e8f0"/>
            <rect x="6" y="17" width="32" height="30" rx="8" fill="url(#w11RedCard)"/>
            <rect x="7" y="18" width="30" height="28" rx="7" fill="none" stroke="#ffffff" stroke-opacity="0.35"/>
            <text x="22" y="36.5" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800" letter-spacing="0.4" font-family="Segoe UI, Inter, sans-serif">PDF</text>
        </svg>
    `;

    const win11FlowArrow = `
        <svg viewBox="0 0 84 32" class="w-16 h-7 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden="true">
            <rect x="4" y="6" width="76" height="20" rx="10" fill="currentColor" opacity="0.1"/>
            <path d="M22 16 H56 M50 10 L58 16 L50 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;

    container.innerHTML = `
        <div class="space-y-5">
            <div class="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-gradient-to-r from-sky-50/90 via-white to-rose-50/80 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-900 p-4 shadow-sm">
                <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div class="flex items-center gap-3.5 w-full sm:w-auto">
                        ${win11WordIcon}
                        <div>
                            <div class="text-sm font-bold text-slate-900 dark:text-white">Word Document</div>
                            <div class="text-xs text-slate-500 dark:text-zinc-400">Supports .docx, .txt, and .html</div>
                        </div>
                    </div>

                    ${win11FlowArrow}

                    <div class="flex items-center gap-3.5 w-full sm:w-auto justify-between sm:justify-end">
                        <div class="sm:text-right">
                            <div class="text-sm font-bold text-slate-900 dark:text-white">PDF Output</div>
                            <div class="text-xs text-slate-500 dark:text-zinc-400">Print layout or quick export</div>
                        </div>
                        ${win11PdfIcon}
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap gap-3 items-center">
                <label class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-semibold cursor-pointer transition">
                    <input type="file" id="docInput" accept=".docx,.txt,.html" class="hidden">Upload .docx / .txt
                </label>
                <select id="docDir" class="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm font-medium">
                    <option value="ltr">LTR (English)</option>
                    <option value="rtl">RTL (العربية)</option>
                </select>
                <input type="text" id="docName" placeholder="Filename" class="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm flex-1 min-w-[160px]">
                <button type="button" id="printPdfBtn" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition">Print / Save Rich PDF</button>
                <button type="button" id="jsPdfBtn" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-semibold transition">Quick Text PDF</button>
            </div>

            <div id="docPreview" contenteditable="true" dir="ltr" class="min-h-[280px] p-5 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-inner overflow-auto leading-relaxed">Paste or upload a .docx document here.</div>
        </div>
    `;

    const prev = document.getElementById('docPreview');
    document.getElementById('docDir').onchange = (e) => { prev.dir = e.target.value; };
    document.getElementById('docInput').onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.name.endsWith('.docx')) {
            const res = await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() });
            prev.innerHTML = res.value || '<p>Empty document</p>';
        } else {
            prev.textContent = await f.text();
        }
        showToast('Document loaded');
    };
    document.getElementById('printPdfBtn').onclick = () => {
        const w = window.open('', '_blank');
        w.document.write(`<html dir="${prev.dir}"><head><title>${document.getElementById('docName').value || 'document'}</title><style>body{font-family:Cairo,Inter,sans-serif;padding:32px;line-height:1.7;}</style></head><body>${prev.innerHTML}</body></html>`);
        w.document.close();
        w.focus();
        w.print();
    };
    document.getElementById('jsPdfBtn').onclick = () => {
        const text = prev.innerText.trim();
        if (!text) return showToast('Add content first');
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const lines = doc.splitTextToSize(text, 180);
        let y = 20;
        lines.forEach(line => {
            if (y > 275) { doc.addPage(); y = 20; }
            doc.text(line, 15, y);
            y += 7;
        });
        doc.save((document.getElementById('docName').value.trim() || 'document') + '.pdf');
        showToast('Text PDF downloaded');
    };
}
