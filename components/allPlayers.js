import { renderError } from '../utils/renderers.js';
import { renderPlayersTable } from '../utils/tables.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';

let currentServerFilter = 'all';
let currentSearch = '';
let currentSort = 'unique_caps';

export async function loadAllPlayers(page = 1, serverId = null, search = null, sort = null) {
    try {
        if (serverId !== null) currentServerFilter = serverId;
        if (search !== null) currentSearch = search;
        if (sort !== null) currentSort = sort;

        const serverParam = currentServerFilter === 'all' ? '' : `&server=${currentServerFilter}`;
        const searchParam = currentSearch ? `&search=${encodeURIComponent(currentSearch)}` : '';
        const sortParam = `&sort=${currentSort}`;
        const json = await getJson(`/api/players/allPlayers.php?page=${page}${serverParam}${searchParam}${sortParam}`);
        const data = json.data || [];
        const pagination = json.pagination || {};

        if (!Array.isArray(data)) {
            console.error("All players: invalid response", json);
            return;
        }

        renderPlayersTable(document.getElementById("allPlayers"), data, {
            sort: currentSort,
            startRank: (page - 1) * pagination.perPage + 1,
            serverId: currentServerFilter,
            onSort: (column) => loadAllPlayers(1, null, null, column)
        });

        renderPagination({
            pagination,
            onPageChange: (page) => loadAllPlayers(page)
        });

    } catch (err) {
        console.error("All players error:", err);
        renderError("allPlayers", err);
    }
}

export function initServerFilterPlayers() {
    return setupServerFilter({
        buttonId: "serverFilterBtnPlayers",
        dropdownId: "serverDropdownPlayers",
        onSelect: (serverId) => loadAllPlayers(1, serverId)
    });
}
