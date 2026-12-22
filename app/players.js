import './theme.js';
import { loadAllPlayers, initServerFilterPlayers } from '../components/allPlayers.js';

document.addEventListener("DOMContentLoaded", () => {
    // The search forms on the map, profile and server pages open players.html?q=...
    const query = new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
    document.getElementById('searchbox').value = query;

    loadAllPlayers(1, null, query);
    initServerFilterPlayers();

    document.querySelector('.topnav form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('searchbox')?.value.trim() ?? '';
        loadAllPlayers(1, null, q);
    });
});
