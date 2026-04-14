// map.js
// High-Resolution Leaflet Config for STFMS Nashik

let map = null;

function initMap() {
    if (!document.getElementById('map')) return; // Exit if map div is not on the page

    // 1. Initialize Map centered on Nashik
    map = L.map('map').setView([19.9975, 73.7898], 13);

    // 2. High-Contrast Dark Mode Map Tiles (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // 3. Define Hardcoded Highways & Corridors (High Detail)
    const corridors = {
        'NH-3 (Mumbai-Agra)': [
            [19.9540, 73.8340], // Nashik Road (Bytco)
            [19.9920, 73.8050], // Dwarka Circle
            [20.0050, 73.7910]  // Panchavati
        ],
        'Trimbakeshwar Road': [
            [19.9980, 73.7840], // CBS
            [19.9880, 73.7840]  // Mumbai Naka
        ]
    };

    // Draw Corridors with Red/Yellow/Green representation
    window.trafficPolylines = {};
    
    // NH-3 (Congested - Red/Yellow)
    window.trafficPolylines['NH-3'] = L.polyline(corridors['NH-3'], {
        color: '#ef4444', // Red default (Dwarka congestion)
        weight: 6,
        opacity: 0.8
    }).addTo(map).bindPopup("<b>NH-3 Corridor</b><br>Heavy Congestion at Dwarka Underpass");

    // Trimbak Road (Clear - Green)
    window.trafficPolylines['Trimbak'] = L.polyline(corridors['Trimbakeshwar Road'], {
        color: '#10b981', // Green
        weight: 6,
        opacity: 0.8
    }).addTo(map).bindPopup("<b>Trimbakeshwar Road</b><br>Normal Flow");

    // 4. Custom Markers
    const incidentIcon = L.divIcon({
        className: 'incident-marker-pulse',
        html: '<div style="background: var(--accent-red); width: 16px; height: 16px; border-radius: 50%; box-shadow: 0 0 15px var(--accent-red); animation: flash 1.5s infinite;"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });

    const constructionIcon = L.divIcon({
        className: 'construction-marker',
        html: '<div style="background: var(--accent-yellow); width: 14px; height: 14px; border-radius: 4px; box-shadow: 0 0 10px var(--accent-yellow);"><span style="color:#000; font-size:10px; font-weight:bold; display:block; text-align:center;">🚧</span></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
    });

    // Add Incident
    L.marker([19.9920, 73.8050], {icon: incidentIcon}).addTo(map).bindPopup("<b>AI Alert</b><br>Heavy jam detected at Dwarka");
    // Add Construction
    L.marker([19.9850, 73.8120], {icon: constructionIcon}).addTo(map).bindPopup("<b>Kumbh '27 Construction</b><br>Tapovan Ring Road edge");

}

window.addEventListener('DOMContentLoaded', initMap);

// ==========================================
// A* Pathfinding Logic (Haversine Heuristic)
// ==========================================

class TrafficRouter {
    constructor() {
        this.nodes = {
            'Nashik Road': [19.9540, 73.8340],
            'Bytco Chowk': [19.9590, 73.8290],
            'Mumbai Naka': [19.9880, 73.7840],
            'Dwarka': [19.9920, 73.8050],
            'CBS': [19.9980, 73.7840],
            'Panchavati': [20.0050, 73.7910],
            'Kathe Galli': [19.9850, 73.8120]
        };
        
        // Map edges and their baseline km distances
        this.graph = {
            'Nashik Road': [['Bytco Chowk', 0.8]],
            'Bytco Chowk': [['Nashik Road', 0.8], ['Dwarka', 4.5], ['Kathe Galli', 4.0]],
            'Dwarka': [['Bytco Chowk', 4.5], ['CBS', 3.0], ['Panchavati', 2.5]],
            'Kathe Galli': [['Bytco Chowk', 4.0], ['Mumbai Naka', 3.0], ['CBS', 3.5]],
            'Mumbai Naka': [['Kathe Galli', 3.0], ['CBS', 2.0]],
            'CBS': [['Dwarka', 3.0], ['Mumbai Naka', 2.0], ['Panchavati', 1.5], ['Kathe Galli', 3.5]],
            'Panchavati': [['CBS', 1.5], ['Dwarka', 2.5]]
        };
        
        // Dynamic traffic weighting
        this.trafficWeights = {
            'Dwarka': 8.0,       // Severe jam (Huge penalty to route planner)
            'Bytco Chowk': 2.0,  // Moderate
            'Mumbai Naka': 1.0   // Clear
        };
    }

    haversineRadius(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    }

    findOptimalRoute(start, goal) {
        let openSet = new Set([start]);
        let cameFrom = {};
        let gScore = {}; 
        let fScore = {}; 
        
        for (let node in this.nodes) {
            gScore[node] = Infinity;
            fScore[node] = Infinity;
        }
        gScore[start] = 0;
        fScore[start] = this.haversineRadius(this.nodes[start][0], this.nodes[start][1], this.nodes[goal][0], this.nodes[goal][1]);
        
        while (openSet.size > 0) {
            let current = null;
            let lowestF = Infinity;
            for (let node of openSet) {
                if (fScore[node] < lowestF) { lowestF = fScore[node]; current = node; }
            }
            
            if (current === goal) return this.reconstructPath(cameFrom, current);
            
            openSet.delete(current);
            
            for (let neighborInfo of this.graph[current]) {
                let neighbor = neighborInfo[0];
                let dist = neighborInfo[1];
                
                // Add Traffic Penalty dynamically! Weight edges heavily if node is congested
                let t_multiplier = this.trafficWeights[neighbor] || 1.0;
                let tentative_gScore = gScore[current] + (dist * t_multiplier);
                
                if (tentative_gScore < gScore[neighbor]) {
                    cameFrom[neighbor] = current;
                    gScore[neighbor] = tentative_gScore;
                    fScore[neighbor] = gScore[neighbor] + this.haversineRadius(this.nodes[neighbor][0], this.nodes[neighbor][1], this.nodes[goal][0], this.nodes[goal][1]);
                    openSet.add(neighbor);
                }
            }
        }
        return null; // No path found
    }
    
    reconstructPath(cameFrom, current) {
        let totalPath = [current];
        while (cameFrom[current]) {
            current = cameFrom[current];
            totalPath.unshift(current);
        }
        return totalPath;
    }
}

// Router Event Injection
const router = new TrafficRouter();
let currentRoutePolyline = null;

setTimeout(() => { // ensure DOM loads
    if(document.getElementById('route-form')) {
        document.getElementById('route-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const start = document.getElementById('route-source').value;
            const dest = document.getElementById('route-dest').value;
            
            const path = router.findOptimalRoute(start, dest);
            
            if(currentRoutePolyline) map.removeLayer(currentRoutePolyline);
            
            if (path) {
                let latlngs = path.map(node => router.nodes[node]);
                // Dashed A* route path
                currentRoutePolyline = L.polyline(latlngs, {
                    color: '#8b5cf6', weight: 6, opacity: 0.9, dashArray: '10, 10'
                }).addTo(map);
                
                map.fitBounds(currentRoutePolyline.getBounds(), {padding: [50, 50]});
                
                const routeDistance = path.length * 2.5; 
                const idealTime = Math.round((routeDistance / 40) * 60); 
                let trafficPenalty = path.includes('Dwarka') ? 18 : (path.includes('Bytco Chowk') ? 8 : 2);
                
                document.getElementById('ideal-eta').innerText = idealTime + ' mins';
                document.getElementById('traffic-eta').innerText = (idealTime + trafficPenalty) + ' mins';
                
                if (!path.includes('Dwarka')) {
                    document.getElementById('route-alert').innerHTML = `<i data-lucide="shield-check" style="width:14px; height:14px;"></i> Route optimized via avoiding Dwarka heavy jam.`;
                    document.getElementById('route-alert').style.color = "var(--accent-green)";
                } else {
                    document.getElementById('route-alert').innerHTML = `<i data-lucide="alert-triangle" style="width:14px; height:14px;"></i> Route passes through heavy congestion at Dwarka.`;
                    document.getElementById('route-alert').style.color = "var(--accent-red)";
                }
                if (window.lucide) lucide.createIcons();
                document.getElementById('route-result').style.display = 'block';
            } else {
                alert("No available route.");
            }
        });
    }
}, 500);
