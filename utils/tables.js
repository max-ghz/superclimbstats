import { formatTime, formatDate } from './formatters.js';
import { renderStatus, renderPosition, renderTeam, renderServer } from './renderers.js';
import { sanitize } from './sanitize.js';

export function renderMapLink(mapName) {
    return `<a href="map.html?map=${encodeURIComponent(mapName ?? "")}">${sanitize(mapName ?? "-")}</a>`;
}

export function renderPlayerLink(username, serverId = 'all') {
    const server = serverId !== 'all' ? `&server=${encodeURIComponent(serverId)}` : '';
    return `<a href="profile.html?username=${encodeURIComponent(username ?? "")}${server}">${sanitize(username ?? "-")}</a>`;
}

function renderCells(cells) {
    return cells.map(cell => `<div class="cell">${cell}</div>`).join('');
}

// Every caps table ends with the same six columns, only the first two differ
export function renderCapsTable(rows, firstHeaders, firstCells) {
    const headers = [...firstHeaders, 'Cap Time', 'Status', '', 'Team', 'Server', 'Time and Date'];

    const body = rows.map((r, i) => `
        <div class="row ${i % 2 ? "alt" : ""}">
            ${renderCells([
                ...firstCells(r, i),
                formatTime(r.record_time),
                renderStatus(r.status),
                renderPosition(r.position),
                renderTeam(r.team),
                renderServer(r.server_id, r.server),
                formatDate(r.record_date)
            ])}
        </div>
    `).join('');

    return `<div class="row header">${renderCells(headers)}</div>${body}`;
}

export function renderMapPlayerCaps(rows, serverId = 'all') {
    return renderCapsTable(rows, ['Map', 'Player'], (r) => [
        renderMapLink(r.map_name),
        renderPlayerLink(r.username, serverId)
    ]);
}

export function renderPlayersTable(container, rows, { sort, startRank = 1, serverId = 'all', onSort }) {
    const sortable = (column, label) =>
        `<div class="cell sortable" data-sort="${column}">${label}${sort === column ? ' ▼' : ''}</div>`;
    const medal = (name, count) =>
        `<img src="images/tables/medal-${name}.png" alt="${name}"> ${sanitize(count ?? 0)}`;

    const body = rows.map((r, i) => `
        <div class="row ${i % 2 ? "alt" : ""}">
            ${renderCells([
                startRank + i,
                renderPlayerLink(r.username, serverId),
                sanitize(r.unique_caps ?? "-"),
                sanitize(r.total_caps ?? "-"),
                medal('gold', r.gold),
                medal('silver', r.silver),
                medal('bronze', r.bronze),
                renderServer(r.server_id, r.server),
                formatDate(r.last_active_at)
            ])}
        </div>
    `).join('');

    container.innerHTML = `
        <div class="row header">
            <div class="cell">#</div>
            <div class="cell">Player</div>
            ${sortable('unique_caps', 'Unique Caps')}
            ${sortable('total_caps', 'Total Caps')}
            ${sortable('gold', 'Gold')}
            <div class="cell">Silver</div>
            <div class="cell">Bronze</div>
            <div class="cell">Server</div>
            <div class="cell">Last Cap</div>
        </div>
        ${body}
    `;

    container.querySelectorAll('.sortable[data-sort]').forEach(el => {
        el.addEventListener('click', () => onSort(el.dataset.sort));
    });
}
