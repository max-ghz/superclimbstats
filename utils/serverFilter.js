import { fetchServers } from '../api/core/apiClient.js';
import { renderServer } from './renderers.js';
import { sanitize } from './sanitize.js';

export async function setupServerFilter({ buttonId, dropdownId, onSelect }) {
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

        const serverId = item.dataset.server;
        const serverName = item.dataset.name;
        onSelect(serverId);
        dropdown.classList.remove('open');

        dropdown.querySelectorAll('div[data-server]').forEach(d => d.classList.remove('active'));
        item.classList.add('active');

        btn.innerHTML = serverId === 'all' ? 'All Servers' : renderServer(Number(serverId), serverName);
    });
}
