export function initTool(container, core) {
    const { showToast } = core;
    container.innerHTML = `
        <div class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 items-center">
                <div class="flex items-center gap-3">
                    <img src="./assets/word-preview.svg" alt="Word Icon" class="w-16 h-11 rounded-lg border border-slate-200 bg-white">
                    <span class="text-xs font-semibold text-slate-600">Supports .docx, .txt, and .html</span>
                </div>
                <div class="flex items-center justify-start sm:justify-end gap-3">
                    <span class="text-xs font-semibold text-slate-600">Export to PDF</span>
                    <img src="./assets/pdf-preview.svg" alt="PDF Icon" class="w-16 h-11 rounded-lg border border-slate-200 bg-white">
                </div>
            </div>
            <div class="flex flex-wrap gap-3 items-center">
                <label class="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-medium cursor-pointer">
                    <input type="file" id="docInput" accept=".docx,.txt,.html" class="hidden">Upload .docx / .txt
                </label>
                <select id="docDir" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm">
                    <option value="ltr">LTR (English)</option>
                    <option value="rtl">RTL (العربية)</option>
                </select>
                <input type="text" id="docName" placeholder="Filename" class="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm flex-1 min-w-[160px]">
                <button type="button" id="printPdfBtn" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold">Print / Save Rich PDF</button>
                <button type="button" id="jsPdfBtn" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm font-semibold">Quick Text PDF</button>
            </div>
            <div id="docPreview" contenteditable="true" dir="ltr" class="min-h-[280px] p-5 rounded-xl bg-white text-slate-900 border border-slate-200 overflow-auto leading-relaxed">Paste or upload a .docx document here.</div>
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
        lines.forEach(line => { if (y > 275) { doc.addPage(); y = 20; } doc.text(line, 15, y); y += 7; });
        doc.save((document.getElementById('docName').value.trim() || 'document') + '.pdf');
        showToast('Text PDF downloaded');
    };
}
