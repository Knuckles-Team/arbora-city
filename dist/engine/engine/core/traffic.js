/** The most moving elements one road carries at once. */
export const MAX_PER_ROAD = 8;
const MOVING = {
    'tool.call': 'vehicle',
    'tool.result': 'vehicle',
    'task.assigned': 'pedestrian',
    'character.traveling': 'pedestrian',
};
const FAILURES = new Set(['task.failed', 'asset.failed']);
const DEPLOYS = new Set(['construction.progress']);
const NORMAL = new Set(['tool.call', 'task.assigned', 'task.done']);
function addSignal(map, id, s) {
    const list = map.get(id) ?? [];
    if (!list.includes(s))
        list.push(s);
    map.set(id, list);
}
/** Derive the traffic and the health signals from the recent events over the derived roads. */
export function trafficFrom(city, events) {
    const byBuilding = new Map();
    for (const r of city.roads) {
        for (const end of [r.from, r.to]) {
            const list = byBuilding.get(end) ?? [];
            list.push(r.id);
            byBuilding.set(end, list);
        }
    }
    const perRoad = new Map();
    const movers = [];
    const signals = new Map();
    let dropped = 0;
    events.forEach((e, i) => {
        const b = e.building;
        if (!b)
            return;
        if (FAILURES.has(e.type)) {
            addSignal(signals, b, 'fire');
            addSignal(signals, b, 'siren');
        }
        else if (DEPLOYS.has(e.type))
            addSignal(signals, b, 'scaffold');
        else if (NORMAL.has(e.type)) {
            addSignal(signals, b, 'windows');
            addSignal(signals, b, 'smoke');
        }
        const kind = MOVING[e.type];
        const roads = byBuilding.get(b);
        if (!kind || !roads?.length)
            return;
        const road = roads[i % roads.length];
        const n = perRoad.get(road) ?? 0;
        if (n >= MAX_PER_ROAD) {
            dropped++;
            return;
        }
        perRoad.set(road, n + 1);
        movers.push({ id: `${e.id ?? e.type}-${i}`, roadId: road, kind, provenance: e.provenance });
    });
    return { movers, signals, dropped };
}
//# sourceMappingURL=traffic.js.map