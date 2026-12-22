import { fetchServers } from '../api/core/apiClient.js';
import { renderServer } from './renderers.js';
import { sanitize } from './sanitize.js';

export async function setupServerFilter({ buttonId, dropdownId, onSelect, selected = 'all' }) {
    const btn = document.getElementById(buttonId);
    const dropdown = document.getElementById(dropdownId);

    if (!btn || !dropdown) return;

    try {
        const servers = await fetchServers();

        let html = '<div class="active" data-server="all">All Servers</div>';
        servers.forEach(server => {
            html += `<div data-server="${Number(server.id)}" data-name="${sanitize(server.name)}">${renderServer(Number(server.id), server.name)}</div>`;
        });
        dropdown.innerHTML = html;

        const initial = [...dropdown.children].find(d => d.dataset.server === String(selected));
        if (initial) markSelected(btn, dropdown, initial);
    } catch (err) {
        console.error("Failed to load servers:", err);
    }

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });

    document.addEventListener('click', () => {
        dropdown.classList.remove('open');
    });

    dropdown.addEventListener('click', (e) => {
        const item = e.target.closest('div[data-server]');
        if (!item) return;

        e.stopPropagation();

        onSelect(item.dataset.server);
        dropdown.classList.remove('open');
        markSelected(btn, dropdown, item);
    });
}

function markSelected(btn, dropdown, item) {
    dropdown.querySelectorAll('div[data-server]').forEach(d => d.classList.remove('active'));
    item.classList.add('active');

    const { server, name } = item.dataset;
    btn.innerHTML = server === 'all' ? 'All Servers' : renderServer(Number(server), name);
}
