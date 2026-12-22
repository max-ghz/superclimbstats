import { renderPagination } from '../utils/pagination.js';
import { formatTime, formatDate } from '../utils/formatters.js';
import { renderServer, renderStatus, renderPosition, renderTeam, renderError } from '../utils/renderers.js';
import { sanitize } from '../utils/sanitize.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';

let currentMapName = '';
let currentServerFilter = 'all';

export async function loadMapInfo(mapName, page = 1, serverId = null) {
    if (serverId !== null) currentServerFilter = serverId;
    currentMapName = mapName;

    const container = document.getElementById("mapInfo");
    container.innerHTML = "Loading...";

    try {
        const params = new URLSearchParams({ map: mapName, page });
        if (currentServerFilter !== 'all') params.set('server', currentServerFilter);

        const json = await getJson(`/api/details/mapInfo.php?${params}`);

        const rows = json.data || [];
        const pagination = json.pagination || {};

        let html = `
            <div class="row header">
                <div class="cell">Rank</div>
                <div class="cell">Player</div>
                <div class="cell">Cap Time</div>
                <div class="cell">Status</div>
                <div class="cell"></div>
                <div class="cell">Team</div>
                <div class="cell">Server</div>
                <div class="cell">Time and Date</div>
            </div>
        `;

        rows.forEach((r, index) => {
            const rank = ((pagination.currentPage - 1) * 25) + index + 1;

            html += `
                <div class="row ${index % 2 ? "alt" : ""}">
                    <div class="cell">#${rank}</div>
                    <div class="cell">
                        <a href="profile.html?username=${encodeURIComponent(r.username ?? "")}">${sanitize(r.username ?? "-")}</a>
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
            onPageChange: (p) => loadMapInfo(mapName, p)
        });

    } catch (err) {
        console.error(err);
        renderError("mapInfo", err);
    }
}

export function initMapServerFilter() {
    return setupServerFilter({
        buttonId: "mapServerFilterBtn",
        dropdownId: "mapServerDropdown",
        onSelect: (serverId) => loadMapInfo(currentMapName, 1, serverId)
    });
}
