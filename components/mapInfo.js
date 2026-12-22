import { renderPagination } from '../utils/pagination.js';
import { renderError } from '../utils/renderers.js';
import { renderCapsTable, renderPlayerLink } from '../utils/tables.js';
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

        const startRank = (pagination.currentPage - 1) * pagination.perPage + 1;

        container.innerHTML = renderCapsTable(rows, ['Rank', 'Player'], (r, i) => [
            `#${startRank + i}`,
            renderPlayerLink(r.username)
        ]);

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
