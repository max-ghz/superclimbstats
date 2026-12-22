import { formatTime, formatDate } from '../utils/formatters.js';
import { renderPosition, renderServer, renderError } from '../utils/renderers.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';
import { setupServerFilter } from '../utils/serverFilter.js';
import { renderMapLink } from '../utils/tables.js';

const MEDALS = { all: 'All', gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

let currentUsername = '';
let currentServerFilter = 'all';
let currentMedal = 'all';

export async function loadPlayerMedals(username, page = 1, serverId = null, medal = null) {
    try {
        currentUsername = username;
        if (serverId !== null) currentServerFilter = serverId;
        if (medal !== null) currentMedal = Object.hasOwn(MEDALS, medal) ? medal : 'all';

        const params = new URLSearchParams({ username, page });
        if (currentServerFilter !== 'all') params.set('server', currentServerFilter);
        if (currentMedal !== 'all') params.set('medal', currentMedal);

        const { data, counts, pagination } = await getJson(`/api/details/playerMedals.php?${params}`);

        renderMedalTabs(counts);

        let html = `
        <div class="row header">
            <div class="cell">Medal</div>
            <div class="cell">Map</div>
            <div class="cell">Cap Time</div>
            <div class="cell">Server</div>
            <div class="cell">Time and Date</div>
        </div>
        `;

        data.forEach((r, i) => {
            html += `
            <div class="row ${i % 2 ? "alt" : ""}">
                <div class="cell">${renderPosition(r.medal)}</div>
                <div class="cell">${renderMapLink(r.map_name)}</div>
                <div class="cell">${formatTime(r.record_time)}</div>
                <div class="cell">${renderServer(r.server_id, r.server)}</div>
                <div class="cell">${formatDate(r.record_date)}</div>
            </div>
            `;
        });

        if (data.length === 0) html += '<p>No medals found.</p>';

        document.getElementById("playerMedals").innerHTML = html;

        renderPagination({
            pagination: pagination.totalPages > 1 ? pagination : null,
            onPageChange: (p) => loadPlayerMedals(currentUsername, p)
        });

    } catch (err) {
        console.error("Player medals error:", err);
        renderError("playerMedals", err);
    }
}

function renderMedalTabs(counts) {
    const tabs = document.getElementById("medalTabs");

    tabs.innerHTML = Object.entries(MEDALS).map(([medal, label]) => `
        <button class="tab ${medal === currentMedal ? 'active' : ''}" type="button" data-medal="${medal}">
            ${label} (${Number(medal === 'all' ? counts.total : counts[medal])})
        </button>
    `).join('');

    tabs.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => loadPlayerMedals(currentUsername, 1, null, tab.dataset.medal));
    });
}

export function initMedalsServerFilter(selected) {
    return setupServerFilter({
        buttonId: "medalsServerFilterBtn",
        dropdownId: "medalsServerDropdown",
        selected,
        onSelect: (serverId) => loadPlayerMedals(currentUsername, 1, serverId)
    });
}
