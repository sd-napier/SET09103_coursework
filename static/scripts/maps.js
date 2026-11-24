import { LeafletMap, TileLayer } from 'leaflet';
/*The code below pulls in a map from the internet, according to two paramaters:
* latitude and longitude in an array, while the last parameter is the zoom level
* I've used the midway point of the River Dane's course as coordinates for centering
* which is the river where the fish monitoring locations are, along the course of
*/
const map = new LeafletMap('map').setView([53.170165, -2.204437], 10);
//Gets the ID of the div where the map is embedded
const mapElement = document.getElementById('map');
//Sets the width, although this has also been set in main.css
mapElement.style.width = '700px';
//Weird naming for this one, but basically checks if the map container size has changed, and updates dynamically
map.invalidateSize();

new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// Need to use classic "fetch" as d3.json and d3.fetch were just not working.
// Even changed d3 version and only now that I've gone to 
const response = await fetch("/apis/get_locations");
const markers = await response.json();

/* Credit to D3 Graph Gallery (https://d3-graph-gallery.com/graph/bubblemap_leaflet_basic.html), accessed on 17/11/2026
 * The portion of the code starting from "d3.select('#mapid')" helped align coordinates between my dataset coordinates and the map
 */

// Append an SVG directly to Leaflet's overlayPane with overflow visible
const svg = d3.select(map.getPanes().overlayPane)
    .append("svg")
    .style("overflow", "visible")
    .style("position", "relative");

const g = svg.append("g").attr("class", "leaflet-zoom-hide");



const tooltip = d3.select("#map")
    .append("div")
    .style("position", "absolute")
    .style("text-align", "center")
    .style("padding", "15px")
    .style("font", "12px sans-serif")
    .style("background", "#03bafc")
    .style("border", "0px")
    .style("border-radius", "8px")
    .style("font-size", "12px");

const mouseover = function(event, d) {
    tooltip.style("opacity", 1)
}
var mousemove = function(event, d) {
    tooltip
    .html(d.SPECIES_NAME + "<br>" + "long: " + d.longitude + "<br>" + "lat: " + d.latitude)
    .style("left", (event.x)/2 + "px")
    .style("top", (event.y)/2 - 30 + "px")
}
var mouseleave = function(event, d) {
    tooltip.style("opacity", 0)
}

g.selectAll("circle")
  .data(markers)
  .enter()
  .append("circle")
    .attr("cx", d => map.latLngToLayerPoint([d.latitude, d.longitude]).x)
    .attr("cy", d => map.latLngToLayerPoint([d.latitude, d.longitude]).y)
    .attr("r", 10)
    .style("fill", "red")
    .attr("stroke", "red")
    .attr("stroke-width", 3)
    .attr("fill-opacity", 0.4)
    .on("mouseover", mouseover)
    .on("mousemove", mousemove)
    .on("mouseleave", mouseleave);



function update() {
  g.selectAll("circle")
    .attr("cx", d => map.latLngToLayerPoint([d.latitude, d.longitude]).x)
    .attr("cy", d => map.latLngToLayerPoint([d.latitude, d.longitude]).y);
}

map.on("zoomend moveend", update);