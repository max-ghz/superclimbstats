import { formatDate, formatPlaytime } from '../utils/formatters.js';
import { renderServer, renderError } from '../utils/renderers.js';
import { renderCapsTable, renderMapLink } from '../utils/tables.js';
import { sanitize } from '../utils/sanitize.js';
import { renderPagination } from '../utils/pagination.js';
import { getJson } from '../api/core/apiClient.js';

let currentUsername = '';
let currentServerFilter = 'all';
let docClickHandlerSet = false;

export async function loadPlayerProfile(username, page = 1, serverId = null) {
    try {
        currentUsername = username;
        if (serverId !== null) currentServerFilter = serverId;

        const params = new URLSearchParams({ page });
        if (currentServerFilter !== 'all') params.set('server', currentServerFilter);

        const json = await getJson(`/api/details/playerProfile.php?username=${encodeURIComponent(username)}&${params}`);

        const player = json.player || {};
        const caps = json.caps || [];
        const pagination = json.pagination || {};
        const servers = json.servers || [];

        renderPlayerInfo(player, servers);
        renderPlayerCaps(caps);
        renderPagination({
            pagination: pagination.totalPages > 1 ? pagination : null,
            onPageChange: (p) => loadPlayerProfile(currentUsername, p)
        });

    } catch (err) {
        console.error("Player profile error:", err);
        renderError("playerInfo", err);
    }
}

function medalsUrl(username, medal) {
    const params = new URLSearchParams({ username, medal });
    if (currentServerFilter !== 'all') params.set('server', currentServerFilter);
    return sanitize(`medals.html?${params}`);
}

function renderPlayerInfo(player, servers) {
    const container = document.getElementById("playerInfo");

    // Servers display line
    let serversHtml;
    if (currentServerFilter === 'all') {
        const perLine = 3;
        const parts = servers.map(s => `<span class="profile-server">${renderServer(s.server_id, s.server)}</span>`);
        const lines = [];
        for (let i = 0; i < parts.length; i += perLine) {
            lines.push(parts.slice(i, i + perLine).join('&nbsp; '));
        }
        serversHtml = `Servers: ${lines.join('<br>') || '-'}`;
    } else {
        const srv = servers.find(s => String(s.server_id) === String(currentServerFilter));
        serversHtml = `Server: ${srv ? renderServer(srv.server_id, srv.server) : '-'}`;
    }

    // Dropdown button label
    const activeServer = servers.find(s => String(s.server_id) === String(currentServerFilter));
    const btnLabel = currentServerFilter === 'all' ? 'Combined' : (activeServer?.server ?? `Server ${currentServerFilter}`);

    // Dropdown items
    let dropdownHtml = `<div class="${currentServerFilter === 'all' ? 'active' : ''}" data-server="all">Combined</div>`;
    servers.forEach(s => {
        const active = String(s.server_id) === String(currentServerFilter) ? 'active' : '';
        dropdownHtml += `<div class="${active}" data-server="${sanitize(s.server_id)}">${renderServer(s.server_id, s.server)}</div>`;
    });

    container.innerHTML = `
        <div class="profile-header">
            <div class="profile-info">
                <div class="profile-username">${sanitize(player.username ?? "-")}</div>
                <div class="profile-stat-line">
                    Total Caps: <strong>${sanitize(player.total_caps ?? "-")}</strong>
                    &nbsp;&mdash;&nbsp;
                    Unique Caps: <strong>${sanitize(player.unique_caps ?? "-")}</strong>
                    &nbsp;&mdash;&nbsp;
                    Gold Rank: <strong>#${sanitize(player.rank ?? "-")}</strong>
                </div>
                <div class="profile-detail-line">${serversHtml}</div>
                <div class="profile-detail-line">Member since: ${formatDate(player.created_at)}</div>
                <div class="profile-stat-line">Last Active: ${formatDate(player.last_active_at)}</div>
                <div class="profile-medals">
                    <a href="${medalsUrl(player.username, 'gold')}" title="Show gold medals">
                        <img src="images/tables/medal-gold.png" alt="gold" class="medal-img">
                        <strong>${sanitize(player.gold ?? 0)}</strong>
                    </a>
                    &nbsp;
                    <a href="${medalsUrl(player.username, 'silver')}" title="Show silver medals">
                        <img src="images/tables/medal-silver.png" alt="silver" class="medal-img">
                        <strong>${sanitize(player.silver ?? 0)}</strong>
                    </a>
                    &nbsp;
                    <a href="${medalsUrl(player.username, 'bronze')}" title="Show bronze medals">
                        <img src="images/tables/medal-bronze.png" alt="bronze" class="medal-img">
                        <strong>${sanitize(player.bronze ?? 0)}</strong>
                    </a>
                </div>
            </div>
            <div>
                <div class="sort-wrapper">
                    <span>Sort by:</span>
                    <div class="sort-select">
                        <button class="sort-trigger" id="profileServerBtn" type="button">${sanitize(btnLabel)}</button>
                        <div class="sort-options" id="profileServerDropdown">${dropdownHtml}</div>
                    </div>
                </div>
                <div class="profile-playtime">
                    <div>Playtime: <strong>${formatPlaytime(player.playtime)}</strong></div>
                    <div>Playtime Rank: <strong>${player.playtime_rank ? `#${Number(player.playtime_rank)}` : '-'}</strong></div>
                </div>
            </div>
        </div>
    `;

    const btn = container.querySelector('#profileServerBtn');
    const dropdown = container.querySelector('#profileServerDropdown');

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });

    if (!docClickHandlerSet) {
        docClickHandlerSet = true;
        document.addEventListener('click', () => {
            const d = document.getElementById('profileServerDropdown');
            if (d) d.classList.remove('open');
        });
    }

    dropdown.addEventListener('click', (e) => {
        const item = e.target.closest('div[data-server]');
        if (!item) return;
        e.stopPropagation();
        loadPlayerProfile(currentUsername, 1, item.dataset.server);
        dropdown.classList.remove('open');
    });
}

function renderPlayerCaps(caps) {
    const container = document.getElementById("playerCaps");

    if (!Array.isArray(caps) || caps.length === 0) {
        container.innerHTML = '<p>No caps found for this player.</p>';
        return;
    }

    container.innerHTML = renderCapsTable(caps, ['Map', 'Total Scores'], (r) => [
        renderMapLink(r.map_name),
        sanitize(r.map_caps_count ?? 1)
    ]);
}
