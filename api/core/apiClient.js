export async function getJson(url) {
    const res = await fetch(url);
    // Proxy errors may return HTML instead of JSON
    const json = await res.json().catch(() => null);
    if (!res.ok || json === null) {
        throw new Error(json?.error || `Request failed (${res.status})`);
    }
    return json;
}

export async function fetchLatestCaps(serverId = 'all') {
    const param = serverId !== 'all' ? `?server=${encodeURIComponent(serverId)}` : '';
    const json = await getJson(`/api/home/latest.php${param}`);
    return Array.isArray(json) ? json : json.data || [];
}

export async function fetchInitialCaps(serverId = 'all') {
    const param = serverId !== 'all' ? `?server=${encodeURIComponent(serverId)}` : '';
    const json = await getJson(`/api/home/initial.php${param}`);
    return Array.isArray(json) ? json : json.data || [];
}

export async function fetchTopPlayers(serverId = 'all', search = '', sort = 'gold') {
    const params = new URLSearchParams({ sort });
    if (serverId !== 'all') params.set('server', serverId);
    if (search) params.set('search', search);
    const json = await getJson(`/api/home/topPlayers.php?${params}`);
    return Array.isArray(json) ? json : json.data || [];
}

export async function fetchServers() {
    const json = await getJson("/api/core/servers.php");
    return Array.isArray(json) ? json : [];
}
