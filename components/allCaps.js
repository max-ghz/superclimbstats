import { formatTime, formatDate } from '../utils/formatters.js';
import { renderStatus, renderPosition, renderTeam, renderServer, renderError } from '../utils/renderers.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';
import { sanitize } from '../utils/sanitize.js';

let currentPage = 1;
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
        currentPage = page;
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

        let html = `
        <div class="row header">
            <div class="cell">Map</div>
            <div class="cell">Player</div>
            <div class="cell">Cap Time</div>
            <div class="cell">Status</div>
            <div class="cell"></div>
            <div class="cell">Team</div>
            <div class="cell">Server</div>
            <div class="cell">Time and Date</div>
        </div>
        `;

        data.forEach((r, i) => {
            html += `
            <div class="row ${i % 2 ? "alt" : ""}">
                <div class="cell">
                    <a href="map.html?map=${encodeURIComponent(r.map_name ?? "")}">${sanitize(r.map_name ?? "-")}</a>
                </div>
                <div class="cell">
                    <a href="profile.html?username=${encodeURIComponent(r.username ?? "")}${currentServerFilter !== 'all' ? `&server=${encodeURIComponent(currentServerFilter)}` : ''}">${sanitize(r.username ?? "-")}</a>
                </div>
                <div class="cell">${formatTime(r.record_time)}</div>
                <div class="cell">${renderStatus(r.status)}</div>
                <div class="cell">${renderPosition(r.position)}</div>
                <div class="cell">${renderTeam(r.team)}</div>
                <div class="cell">${renderServer(r.server_id, r.server)}</div>
                <div class="cell">${formatDate(r.record_date)}</div>
            </div>
            `;
        });

        container.innerHTML = html;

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
