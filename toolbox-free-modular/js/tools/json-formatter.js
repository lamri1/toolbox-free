export function initTool(container, core) {
    const { triggerDownload } = core;
    container.innerHTML = `
        <div class="space-y-4">
            <div class="flex flex-wrap gap-2">
                <label class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm cursor-pointer">
                    <input type="file" id="jsonFile" accept=".json,.txt" class="hidden">Upload .json
                </label>
                <button type="button" id="jFmt" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">Beautify</button>
                <button type="button" id="jMin" class="px-4 py-2 rounded-xl bg-slate-700 text-white text-sm font-semibold">Minify</button>
                <button type="button" id="jDl" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm">Download .json</button>
            </div>
            <textarea id="jsonArea" rows="11" class="w-full p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 font-mono text-sm" placeholder='{"tool":"ToolBox Free"}'></textarea>
            <p id="jsonStatus" class="text-xs font-medium"></p>
        </div>
    `;
    const area = document.getElementById('jsonArea'), st = document.getElementById('jsonStatus');
    document.getElementById('jsonFile').onchange = async (e) => { if (e.target.files[0]) area.value = await e.target.files[0].text(); };
    const run = (sp) => {
        try { area.value = JSON.stringify(JSON.parse(area.value), null, sp); st.textContent = 'Valid JSON'; st.className = 'text-xs text-emerald-500'; }
        catch (err) { st.textContent = 'Invalid: ' + err.message; st.className = 'text-xs text-rose-500'; }
    };
    document.getElementById('jFmt').onclick = () => run(2);
    document.getElementById('jMin').onclick = () => run(0);
    document.getElementById('jDl').onclick = () => area.value.trim() && triggerDownload(new Blob([area.value], { type: 'application/json' }), 'formatted.json', 'jsonStatus');
}
