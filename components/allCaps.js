import { renderError } from '../utils/renderers.js';
import { renderMapPlayerCaps } from '../utils/tables.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';

let currentServerFilter = 'all';
let currentSearch = '';

export async function loadCapsStats(serverId = 'all') {
    const container = document.getElementById('capsStats');
    if (!container) return;
    try {
        const param = serverId !== 'all' ? `?server=${serverId}` : '';
        const s = await getJson(`/api/core/stats.php${param}`);
        container.innerHTML = `
            <div class="stat-item">Total Recorded Caps: <span class="stat-value">${s.total_caps.toLocaleString()}</span></div>
            <div class="stat-item">Total Recorded Maps: <span class="stat-value">${s.total_maps.toLocaleString()}</span></div>
            <div class="stat-item">Total Recorded Players: <span class="stat-value">${s.total_players.toLocaleString()}</span></div>
        `;
    } catch (err) {
        console.error('Stats error:', err);
    }
}

export async function loadAllCaps(page = 1, serverId = null, search = null) {
    try {
        if (serverId !== null) currentServerFilter = serverId;
        if (search !== null) currentSearch = search;

        const serverParam = currentServerFilter === 'all' ? '' : `&server=${currentServerFilter}`;
        const searchParam = currentSearch ? `&search=${encodeURIComponent(currentSearch)}` : '';
        const json = await getJson(`/api/caps/allCaps.php?page=${page}${serverParam}${searchParam}`);
        const data = json.data || [];
        const pagination = json.pagination || {};

        if (!Array.isArray(data)) {
            console.error("All caps: invalid response", json);
            return;
        }

        const container = document.getElementById("allCaps");

        container.innerHTML = renderMapPlayerCaps(data, currentServerFilter);

        renderPagination({
            pagination,
            onPageChange: (page) => loadAllCaps(page)
        });

    } catch (err) {
        console.error("All caps error:", err);
        renderError("allCaps", err);
    }
}

export function initServerFilterCaps() {
    return setupServerFilter({
        buttonId: "serverFilterBtnCaps",
        dropdownId: "serverDropdownCaps",
        onSelect: (serverId) => loadAllCaps(1, serverId)
    });
}
