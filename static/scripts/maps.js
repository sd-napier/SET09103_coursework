// This imports Leaflet.js for rendering the map
import { LeafletMap, TileLayer } from 'leaflet';

// Class for creating a map  of monitoring locations
class FishMap {
    // Private callback functions
    #click = null;
    #over = null;
    #out = null;

    // Tooltip settings
    #tooltipText = null;
    #markerTooltips = [];
    //Obhject instance constructor of the class
    constructor(container) {
        // Store the map container
        this.container = container;
        // Get the HTML map element
        this.mapElement = document.getElementById(container);
        // Set map dimensions
        this.mapElement.style.width = "900px";
        this.mapElement.style.height = "900px";

        // This section creates the map itself, using the centre point of the river, but doesn't render it. That comes later

        // Coordinates are centred around the River Dane
        this.map = new LeafletMap(container)
            .setView([53.170165, -2.204437], 10);
        // Update map size
        this.map.invalidateSize();
        // This adds the tile layer/actual map of geographical features from OpenStreetMap
        new TileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }
        ).addTo(this.map);
        // Append an SVG to Leaflet's overlay pane
        this.svg = d3.select(this.map.getPanes().overlayPane)
            .append("svg")
            .style("overflow", "visible")
            .style("position", "relative");
        // Create a group for the markers
        this.group = this.svg
            .append("g")
            .attr("class", "leaflet-zoom-hide");
        // Store marker selection
        this.markers = null;
        // This updates the markers when they move or zoom in
        this.map.on("zoomend moveend", () => {
            this.update();
        });
    }

    // This renders the markers on the map
    render(dataset) {
        // Store the data
        this.data = dataset;
        // Remove existing markers, if they exist
        this.group.selectAll("circle").remove();
        // Finally, we draw the maerkers
        this.markers = this.group
            .selectAll("circle")
            .data(dataset)
            .join("circle")
            .attr("class", "fish-marker")
            .attr(
                "cx",
                d => this.map.latLngToLayerPoint(
                    [d.latitude, d.longitude]
                ).x
            )
            .attr(
                "cy",
                d => this.map.latLngToLayerPoint(
                    [d.latitude, d.longitude]
                ).y
            )
            .attr("r", 10)
            .style("fill", "red")
            .attr("stroke", "red")
            .attr("stroke-width", 3)
            .attr("fill-opacity", 0.4);
        // Add interactions and tooltips
        this.#addEvents();
        this.#addTooltips();
        }

    // Here we're adding event listeners for the markers
    #addEvents() {
        if (!this.markers) {
            return;
        }
        this.markers
            .on("click", (event, d) => {
                if (this.#click) {
                    this.#click(d, event);
                }
            })
            .on("mouseover", (event, d) => {
                d3.select(event.currentTarget)
                    .classed("highlight", true);
                if (this.#over) {
                    this.#over(d, event);
                }
            })
            .on("mouseout", (event, d) => {
                d3.select(event.currentTarget)
                    .classed("highlight", false);
                if (this.#out) {
                    this.#out(d, event);
                }
            });
         }

    // In this section, we're adding the tooltips, crucial to represent information for each monitoring site
    #addTooltips() {
        // Destroy previous tooltips
        this.#markerTooltips.forEach(tooltip => tooltip.destroy());
        this.#markerTooltips = [];
        if (!this.markers || !this.#tooltipText) {
            return;
        }
        // Add tooltip content to each marker
        this.markers.each((d, i, nodes) => {

            nodes[i].setAttribute(
                "data-tippy-content",
                this.#tooltipText(d)
            );
        });
        // Initialise Tippy.js
        if (window.tippy) {
            this.#markerTooltips = window.tippy(
                this.markers.nodes(),
                {
                    placement: "top",
                    allowHTML: true
                }
            );
        }
    }

    // This section updatees the marker positions
    update() {
        // Do not attempt to update markers before rendering
        if (!this.markers) {
            return;
        }
        this.markers
            .attr(
                "cx",
                d => this.map.latLngToLayerPoint(
                    [d.latitude, d.longitude]
                ).x
            )
            .attr(
                "cy",
                d => this.map.latLngToLayerPoint(
                    [d.latitude, d.longitude]
                ).y
            );
        }

    // This part highlights the markers on the map
    highlightMarkers(speciesNames = []) {
        if (!this.markers) {
            return;
        }
        this.markers.classed("highlight", d => {

            return speciesNames.includes(d.SPECIES_NAME);
        });
    }

    // Sets callbacks to the event handlers for clickin on, moving over moving outwith the markers
    setClickMarker(callback) {
        this.#click = callback;
        this.#addEvents();
        }
    setOverMarker(callback) {

        this.#over = callback;
        this.#addEvents();
        }
    setOutMarker(callback) {

        this.#out = callback;
        this.#addEvents();
        }

    // Setter for the tooltip, crucial to display information
    setMarkerTooltip(callback) {
        this.#tooltipText = callback;
        this.#addTooltips();
        }
    }

//This fetches the data required for the markers/lat and long
try {
    // Retrieve fish location data from the Flask API
    const markers = await d3.json("/apis/get_locations");
    //Finally, this renders the map
    const fishMap = new FishMap("chart");
    fishMap.render(markers);
    //This creates the tooltip content
    fishMap.setMarkerTooltip(d =>
        `<strong>${d.SPECIES_NAME}</strong><br>
         Longitude: ${d.longitude}<br>
         Latitude: ${d.latitude}`
    );
    // Example click callback
    fishMap.setClickMarker(d => {
        console.log("Clicked marker:", d);
    });

 //Catches exception if no data is found
} catch (error) {
    console.error("Error loading fish location data:", error);
}
