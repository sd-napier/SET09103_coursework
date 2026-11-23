		import {LeafletMap, TileLayer} from 'leaflet';
		const map = new LeafletMap('map').setView([51.505, -0.09], 13);
        const mapElement = document.getElementById('map');
        mapElement.style.width = '700px';
        map.invalidateSize();

        new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);