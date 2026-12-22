import './theme.js';
import { loadPlayerMedals, initMedalsServerFilter } from '../components/playerMedals.js';

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const username = params.get('username');
    const server = params.get('server') ?? 'all';

    if (!username) {
        document.getElementById("playerMedals").innerHTML = '<p class="text-error">No player specified</p>';
        return;
    }

    const title = document.getElementById("medalsTitle");
    title.textContent = username;
    title.href = `profile.html?${new URLSearchParams({ username, ...(server !== 'all' && { server }) })}`;

    loadPlayerMedals(username, 1, server, params.get('medal') ?? 'all');
    initMedalsServerFilter(server);
});
