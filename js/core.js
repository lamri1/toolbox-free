export function toggleTheme() {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('toolbox-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
}

export function initTheme() {
    if (localStorage.getItem('toolbox-theme') === 'light') {
        document.documentElement.classList.remove('dark');
    } else {
        document.documentElement.classList.add('dark');
    }
}

let toastTimer;
export function showToast(msg) {
    const el = document.getElementById('toast');
    const txt = document.getElementById('toastMsg');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-4');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('opacity-0', 'translate-y-4'), 2400);
}

export function triggerDownload(blobOrUrl, filename, statusId) {
    const st = statusId ? document.getElementById(statusId) : null;
    const url = blobOrUrl instanceof Blob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (blobOrUrl instanceof Blob) {
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
    showToast(`Downloaded ${filename}`);
    if (st) {
        st.textContent = `Downloaded: ${filename}`;
        st.className = 'text-xs font-medium text-emerald-500';
    }
}

export function formatBytes(b) {
    if (!b) return '0 B';
    const k = 1024;
    const s = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return (b / Math.pow(k, i)).toFixed(2) + ' ' + s[i];
}

// عدّاد الزيارات المجاني عبر CounterAPI مع fallback محلي إذا حُجب من AdBlock أو غاب الإنترنت
export async function initVisitorCounter(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    try {
        const res = await fetch('https://api.counterapi.dev/v1/lamri1-toolbox-free/visits/up');
        if (!res.ok) throw new Error('Counter API error');
        const data = await res.json();
        if (typeof data.count === 'number') {
            el.textContent = data.count.toLocaleString();
            localStorage.setItem('toolbox-visits-cache', String(data.count));
            return;
        }
    } catch (_) {
        // Fallback: إبقاء عداد محلي في حال حُجبت الخدمة أو لم يتوفر اتصال
    }
    const cached = parseInt(localStorage.getItem('toolbox-visits-cache') || '0', 10) + 1;
    localStorage.setItem('toolbox-visits-cache', String(cached));
    el.textContent = `${cached.toLocaleString()} (local)`;
}
