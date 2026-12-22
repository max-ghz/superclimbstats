import { formatDate } from '../utils/formatters.js';
import { renderPosition, renderError } from '../utils/renderers.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';
import { renderMapLink, renderPlayerLink } from '../utils/tables.js';

let currentServerFilter = 'all';
let currentSearch = '';

export async function loadAllEvents(page = 1, serverId = null, search = null) {
    try {
        if (serverId !== null) currentServerFilter = serverId;
        if (search !== null) currentSearch = search;

        const params = new URLSearchParams({ page });
        if (currentServerFilter !== 'all') params.set('server', currentServerFilter);
        if (currentSearch) params.set('search', currentSearch);

        const { data, pagination } = await getJson(`/api/events/allEvents.php?${params}`);

        let html = `
        <div class="row header">
            <div class="cell"></div>
            <div class="cell">Player</div>
            <div class="cell">Map</div>
            <div class="cell">Medal</div>
            <div class="cell">Time and Date</div>
        </div>
        `;

        data.forEach((r) => {
            const change = r.gained ? 'gained' : 'lost';
            html += `
            <div class="row ${change}">
                <div class="cell event-arrow" title="${change}">${r.gained ? '↑' : '↓'}</div>
                <div class="cell">${renderPlayerLink(r.username)}</div>
                <div class="cell">${renderMapLink(r.map_name)}</div>
                <div class="cell">${renderPosition(r.medal)}</div>
                <div class="cell">${formatDate(r.event_date)}</div>
            </div>
            `;
        });

        if (data.length === 0) html += '<p>No events found.</p>';

        document.getElementById("allEvents").innerHTML = html;

        renderPagination({
            pagination,
            onPageChange: (p) => loadAllEvents(p)
        });

    } catch (err) {
        console.error("Events error:", err);
        renderError("allEvents", err);
    }
}

export function initServerFilterEvents() {
    return setupServerFilter({
        buttonId: "serverFilterBtnEvents",
        dropdownId: "serverDropdownEvents",
        onSelect: (serverId) => loadAllEvents(1, serverId)
    });
}
