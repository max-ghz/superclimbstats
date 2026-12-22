import './theme.js';
import { loadAllEvents, initServerFilterEvents } from '../components/allEvents.js';

document.addEventListener("DOMContentLoaded", () => {
    loadAllEvents(1);
    initServerFilterEvents();

    document.querySelector('.topnav form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('searchbox')?.value.trim() ?? '';
        loadAllEvents(1, null, q);
    });
});
