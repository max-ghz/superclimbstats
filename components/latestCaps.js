import { renderError } from '../utils/renderers.js';
import { renderMapPlayerCaps } from '../utils/tables.js';
import { fetchLatestCaps } from '../api/core/apiClient.js';

export async function loadLatestCaps() {
    try {
        document.getElementById("latestCaps").innerHTML = renderMapPlayerCaps(await fetchLatestCaps());
    } catch (err) {
        console.error("Latest caps error:", err);
        renderError("latestCaps", err);
    }
}
