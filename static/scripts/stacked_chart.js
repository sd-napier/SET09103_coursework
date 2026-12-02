//The stacked bar chart class
class StackedBarChart {
    // Private callback functions
    #click = null;
    #over = null;
    #out = null;
    // Tooltip settings
    #tooltipText = null;
    #barTooltips = [];

    // Objst instance initialisation
    constructor(container) {
        // Store the chart container
        this.container = d3.select(container);
        // Chart dimensions
        this.margin = {
            top: 20,
            right: 180,
            bottom: 60,
            left: 60
        };
        this.width = 900 - this.margin.left - this.margin.right;
        this.height = 900 - this.margin.top - this.margin.bottom;
        // Set the container dimensions
        this.container
            .style("width", "900px")
            .style("height", "900px");
        // Store the chart data and selections
        this.data = [];
        this.bars = null;
    }

    // This section renders the chart
    render(data) {
        this.data = data;
        // Clear any previous chart
        this.container.selectAll("*").remove();
        // Get unique species names
        const subgroups = [];
        data.forEach(function(d) {
            if (!subgroups.includes(d.species)) {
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

        // Data gets transformed from here

        // Convert the data into the wide format
        // required by D3's stack function.
        const chartData = groups.map(site => {
            const siteData = {
                site: site
            };
            subgroups.forEach(species => {
                const record = data.find(d =>
                    d.site === site && d.species === species
                );
                if (record) {
                    siteData[species] = record.fish_count;
                } else {
                    siteData[species] = 0;
                }
            });
            return siteData;
        });

        // This creates the SVG on the page
        this.svg = this.container
            .append("svg")
            .attr("width", this.width + this.margin.left + this.margin.right)
            .attr("height", this.height + this.margin.top + this.margin.bottom)
            .append("g")
            .attr(
                "transform",
                `translate(${this.margin.left},${this.margin.top})`
            );

        //X-axis data and axis attributes
        const x = d3.scaleBand()
            .domain(groups)
            .range([0, this.width])
            .padding(0.2);
        this.svg.append("g")
            .attr("transform", `translate(0,${this.height})`)
            .call(d3.axisBottom(x))
            .selectAll("text")
            .attr("transform", "rotate(-90)")
            .style("text-anchor", "end");

        // Calculate the largest total for a site
        const maxTotal = d3.max(chartData, d =>
            d3.sum(subgroups, species => d[species])
        );

        //Y-axis data and axis attributes
        const y = d3.scaleLinear()
            .domain([0, maxTotal || 0])
            .nice()
            .range([this.height, 0]);
        this.svg.append("g")
            .call(d3.axisLeft(y));

        // Colour scale for the various species
        // d3's schemeTableau10 only has 10 colours, so species colours will repeat afer 10 plots of data
        const color = d3.scaleOrdinal()
            .domain(subgroups)
            .range(d3.schemeTableau10);

        // This is where we start stacking the data
        const stackedData = d3.stack()
            .keys(subgroups)(chartData);

        // Preparation of bar data begins here

        // Flatten the stacked data so each rectangle
        // has its own site, species and count values.
        const barData = [];
        stackedData.forEach(series => {
            series.forEach(point => {
                barData.push({
                    site: point.data.site,
                    species: series.key,
                    count: point[1] - point[0],
                    y0: point[0],
                    y1: point[1]
                });
            });
        });

        // Here is where we draw the bars
        this.bars = this.svg.append("g")
            .selectAll("rect")
            .data(barData)
            .join("rect")
            .attr("class", "bar")
            .attr("x", d => x(d.site))
            .attr("y", d => y(d.y1))
            .attr("height", d => y(d.y0) - y(d.y1))
            .attr("width", x.bandwidth())
            .attr("fill", d => color(d.species));

        // Y-axis label
        this.svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -this.height / 2)
            .attr("y", -45)
            .attr("text-anchor", "middle")
            .text("Recorded fish count");

        // X-axis label
        this.svg.append("text")
            .attr("x", this.width / 2)
            .attr("y", this.height + 55)
            .attr("text-anchor", "middle")
            .text("Monitoring station");

        // This is where the legend is created
        const legend = this.svg.append("g")
            .attr("transform", `translate(${this.width + 10}, 0)`);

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

        // Add interactions and tooltips
        this.#addEvents();
        this.#addTooltips();
    }

    // This section is where we add the event listeners
    #addEvents() {
        if (!this.bars) {
            return;
        }
        this.bars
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

    // Here is where we add tooltip functionality
    #addTooltips() {
        // Destroy previous tooltips
        this.#barTooltips.forEach(tooltip => tooltip.destroy());
        this.#barTooltips = [];
        if (!this.bars || !this.#tooltipText) {
            return;
        }
        // Add tooltip content to each bar
        this.bars.each((d, i, nodes) => {
            nodes[i].setAttribute(
                "data-tippy-content",
                this.#tooltipText(d)
            );
        });

        // Initialise Tippy.js
        if (window.tippy) {
            this.#barTooltips = window.tippy(
                this.bars.nodes(),
                {
                    placement: "top",
                    allowHTML: true
                }
            );
        }
        }

    // Highlighting the bars
    highlightBars(sites = []) {
        if (!this.bars) {
            return;
        }
        this.bars.classed("highlight", d => {

            return sites.includes(d.site);
        });
    }

    // Here we have the callback setters for click, over area and outwith area actions
    setClickBar(callback) {
        this.#click = callback;
        this.#addEvents();
    }
    setOverBar(callback) {
        this.#over = callback;
        this.#addEvents();
    }
    setOutBar(callback) {
        this.#out = callback;
        this.#addEvents();
    }

    // Here is where we set the tooltip
    setBarTooltip(callback) {
        this.#tooltipText = callback;
        this.#addTooltips();
        }
    }

// Finally, here we retrieve the data to be rendered
try {
    // Retrieve diversity data from the Flask API
    const data = await d3.json("/apis/diversity");
    // Create and render the chart
    const stackedChart = new StackedBarChart("#stacked_chart");
    stackedChart.render(data);
    // Sets the content of the tooltips
    stackedChart.setBarTooltip(d =>
        `<strong>${d.species}</strong><br>
         Site: ${d.site}<br>
         Recorded fish count: ${d.count}`
        );
} catch (error) {
    console.error("Error loading diversity data:", error);
    }