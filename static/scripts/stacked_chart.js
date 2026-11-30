
const response = await fetch("/apis/diversity");
const data = await response.json();

// Chart dimensions
const margin = {
    top: 20,
    right: 180,
    bottom: 60,
    left: 60
};

const width = 900 - margin.left - margin.right;
const height = 900 - margin.top - margin.bottom;

const barElement = document.getElementById('chart');
//Sets the width, although this has also been set in main.css
barElement.style.width = '900px';
barElement.style.height = '900px';

// Get unique species names

const subgroups = [];

data.forEach(function(d){
    if (!subgroups.includes(d.species)){
        subgroups.push(d.species);
    }
});

// Get unique monitoring station names
const groups = [];

data.forEach(function(d) {
    if (!groups.includes(d.site)) {
        groups.push(d.site);
    }
});

// Transform the data into the format D3 needs
const chartData = groups.map(site => {

    const siteData = { site: site };

    subgroups.forEach(species => {

        const record = data.find(d =>
            d.site === site && d.species === species
        );

        siteData[species] = record ? record.fish_count : 0;
    });

    return siteData;
});

/* Credit to https://d3-graph-gallery.com/graph/barplot_stacked_basicWide.html,
* accessed 30/11/2026 for base code that I modified to create this chart
*/

// Create SVG
const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform",
        `translate(${margin.left},${margin.top})`);

// X axis
const x = d3.scaleBand()
    .domain(groups)
    .range([0, width])
    .padding(0.2);

svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-35)")
    .style("text-anchor", "end");

// Calculate largest station total
const maxTotal = d3.max(chartData, d =>
    d3.sum(subgroups, species => d[species])
);

// Y axis
const y = d3.scaleLinear()
    .domain([0, maxTotal])
    .nice()
    .range([height, 0]);

svg.append("g")
    .call(d3.axisLeft(y));

// Colour scale
const color = d3.scaleOrdinal()
    .domain(subgroups)
    .range(d3.schemeTableau10);

// Stack the data
const stackedData = d3.stack()
    .keys(subgroups)(chartData);

// Draw bars
svg.append("g")
    .selectAll("g")
    .data(stackedData)
    .join("g")
    .attr("fill", d => color(d.key))
    .selectAll("rect")
    .data(d => d)
    .join("rect")
    .attr("x", d => x(d.data.site))
    .attr("y", d => y(d[1]))
    .attr("height", d => y(d[0]) - y(d[1]))
    .attr("width", x.bandwidth());

// Y axis label
svg.append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -45)
    .attr("text-anchor", "middle")
    .text("Recorded fish count");

// X axis label
svg.append("text")
    .attr("x", width / 2)
    .attr("y", height + 55)
    .attr("text-anchor", "middle")
    .text("Monitoring station");

// Legend
const legend = svg.append("g")
    .attr("transform", `translate(${width + 10}, 0)`);

subgroups.forEach((species, i) => {

    const legendItem = legend.append("g")
        .attr("transform", `translate(0, ${i * 25})`);

    legendItem.append("rect")
        .attr("width", 12)
        .attr("height", 12)
        .attr("fill", color(species));

    legendItem.append("text")
        .attr("x", 18)
        .attr("y", 11)
        .style("font-size", "11px")
        .text(species);
});
