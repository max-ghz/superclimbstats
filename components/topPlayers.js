import { renderError } from '../utils/renderers.js';
import { renderPlayersTable } from '../utils/tables.js';
import { fetchTopPlayers } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';

let currentServerFilter = 'all';
let currentSearch = '';
let currentSort = 'unique_caps';

export async function loadTopPlayers(serverId = 'all', search = null, sort = null) {
    try {
        currentServerFilter = serverId;
        if (search !== null) currentSearch = search;
        if (sort !== null) currentSort = sort;

        const data = await fetchTopPlayers(currentServerFilter, currentSearch, currentSort);

        renderPlayersTable(document.getElementById("topPlayers"), data, {
            sort: currentSort,
            onSort: (column) => loadTopPlayers(currentServerFilter, null, column)
        });

    } catch (err) {
        console.error("Top players error:", err);
        renderError("topPlayers", err);
    }
}

export function initServerFilter() {
    return setupServerFilter({
        buttonId: "serverFilterBtn",
        dropdownId: "serverDropdown",
        onSelect: (serverId) => loadTopPlayers(serverId)
    });
}
