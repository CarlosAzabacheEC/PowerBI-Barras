/**
 * Ranking Azabache — D3 Chart Rendering Engine
 * 
 * Handles SVG lifecycle, scales, bar rendering, animations, and responsive sizing
 */

import * as d3 from "d3";
import powerbi from "powerbi-visuals-api";
import { IChartData, IBarItem, IDimensions, IMargin } from "./types";
import { VisualFormattingSettingsModel } from "./settings";
import { TooltipLabelResolver } from "./labels";

export class ChartRenderer {
    private container: HTMLElement;
    private scrollWrapper: HTMLElement | null = null; // Wrapper for scrollable SVG
    private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> | null = null;
    private xScale: d3.ScaleLinear<number, number> | null = null;
    private yScale: d3.ScaleBand<string> | null = null;
    private settings: VisualFormattingSettingsModel;
    private labelResolver: TooltipLabelResolver;
    private tooltip: d3.Selection<HTMLDivElement, unknown, HTMLElement, unknown> | null = null;
    private prevDimensions: IDimensions | null = null;
    private host: powerbi.extensibility.visual.IVisualHost | null = null;
    private selectedCategory: string | null = null; // Track which bar is selected
    private dataViewTable: string | null = null; // Table name for filtering
    private dataViewColumn: string | null = null; // Column name for filtering

    constructor(
        container: HTMLElement,
        settings: VisualFormattingSettingsModel,
        host?: powerbi.extensibility.visual.IVisualHost
    ) {
        this.container = container;
        this.settings = settings;
        this.host = host || null;
        this.labelResolver = new TooltipLabelResolver();

        // Clear container
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }

        // Create wrapper div for scrollable content
        this.scrollWrapper = document.createElement("div");
        this.scrollWrapper.className = "chart-scroll-wrapper";
        this.scrollWrapper.style.width = "100%";
        this.scrollWrapper.style.height = "100%";
        this.scrollWrapper.style.overflow = "hidden"; // Will be set to auto if needed
        this.scrollWrapper.style.position = "relative";
        this.container.appendChild(this.scrollWrapper);

        // Create tooltip div inside container (not body) for proper positioning
        this.tooltip = d3
            .select(this.container)
            .append("div")
            .attr("class", "ranking-azabache-tooltip hidden");
    }

    /**
     * Update settings (called when properties panel changes)
     * @public
     */
    public updateSettings(newSettings: VisualFormattingSettingsModel): void {
        console.log("[ChartRenderer] Updating settings");
        this.settings = newSettings;
    }

    /**
     * Set DataView metadata for filtering
     * @public
     */
    public setDataViewMetadata(tableName: string | null, columnName: string | null): void {
        this.dataViewTable = tableName;
        this.dataViewColumn = columnName;
        console.log("[ChartRenderer] DataView metadata:", { table: tableName, column: columnName });
    }

    /**
     * Main render method
     * @param data Transformed chart data
     * @param dimensions SVG dimensions
     */
    render(data: IChartData, dimensions: IDimensions): void {
        console.log("[ChartRenderer.render] Called with dimensions:", dimensions);
        console.log("[ChartRenderer.render] Data bars:", data.bars?.length || 0);

        // Handle empty or too-small containers
        if (dimensions.width < 200 || dimensions.height < 150) {
            console.warn("[ChartRenderer.render] Container too small");
            this.renderPlaceholder(
                "Container too small (min 200x150)",
                dimensions
            );
            return;
        }

        // Handle no data
        if (!data.bars || data.bars.length === 0) {
            console.warn("[ChartRenderer.render] No bars in data");
            this.renderPlaceholder(
                "No data to display",
                dimensions
            );
            return;
        }

        // Initialize SVG if needed
        if (!this.svg) {
            console.log("[ChartRenderer.render] Creating new SVG");
            this.svg = d3
                .select(this.scrollWrapper)
                .append("svg")
                .attr("class", "ranking-azabache-chart");
        }

        // Update SVG dimensions (width only, height will be set in updateScales based on scroll needs)
        this.svg
            .attr("width", dimensions.width);

        // Update scales
        this.updateScales(data, dimensions);

        // ALWAYS rebindea data to handle setting changes (sort, topN, etc)
        // This ensures sorting and filtering updates are visible
        this.bindBarSelection(data);

        // Apply transitions
        this.applyTransition(data, 500);

        // Render value labels ON the bars
        this.renderValueLabels(data);

        // Render axes if enabled
        this.renderAxes(data, dimensions);

        // Store current dimensions
        this.prevDimensions = { ...dimensions };

        console.log("[ChartRenderer.render] Render complete");
    }

    /**
     * Update D3 scales based on data and dimensions
     * @private
     */
    private updateScales(data: IChartData, dimensions: IDimensions): void {
        const margin = this.calculateMargins(data);

        const innerWidth = dimensions.width - margin.left - margin.right;
        
        // Calculate height: each bar needs ~40px + padding
        // If total exceeds container, use container height and add scroll
        const barsCount = data.bars.length;
        const minHeightPerBar = 40;
        const requiredHeight = barsCount * minHeightPerBar;
        const maxHeight = dimensions.height - margin.top - margin.bottom;
        const innerHeight = Math.max(requiredHeight, maxHeight);

        // X scale (linear, for values)
        const maxValue = data.bars.length > 0
            ? Math.max(...data.bars.map(b => b.value))
            : 100;
        this.xScale = d3
            .scaleLinear()
            .domain([0, maxValue])
            .range([0, innerWidth]);

        // Y scale (band, for categories)
        const categoryNames = data.bars.map(b => b.category);
        this.yScale = d3
            .scaleBand<string>()
            .domain(categoryNames)
            .range([0, innerHeight])
            .padding(0.2);

        // Update main group transform with scroll container if needed
        if (!this.svg || !this.scrollWrapper) return;

        // Enable scroll if height exceeds container
        const needsScroll = requiredHeight > maxHeight;
        if (needsScroll) {
            this.scrollWrapper.style.overflow = "auto";
        } else {
            this.scrollWrapper.style.overflow = "hidden";
        }

        // Set SVG height to actual required height for scrolling
        this.svg.attr("height", innerHeight + margin.top + margin.bottom);

        let mainGroup = this.svg.select<SVGGElement>("g.main-group");
        if (mainGroup.empty()) {
            mainGroup = this.svg
                .append("g")
                .attr("class", "main-group");
        }

        mainGroup
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Store margin and scales as data attributes for child elements
        (mainGroup.node() as any).__margin = margin;
        (mainGroup.node() as any).__innerWidth = innerWidth;
        (mainGroup.node() as any).__innerHeight = innerHeight;
    }

    /**
     * Bind bar data to SVG rects (enter/update/exit pattern)
     * @private
     */
    private bindBarSelection(data: IChartData): void {
        if (!this.svg || !this.xScale || !this.yScale) return;

        const mainGroup = this.svg.select<SVGGElement>("g.main-group");
        const settings = this.settings;
        const labelResolver = this.labelResolver;
        const tooltip = this.tooltip;
        const container = this.container;

        // Select all bar rectangles
        const bars = mainGroup
            .selectAll<SVGRectElement, IBarItem>("rect.bar")
            .data(data.bars, (d: IBarItem) => d.category);

        // Exit: remove old bars
        bars.exit().remove();

        // Enter + Update: create and update bars
        const barsEnter = bars
            .enter()
            .append("rect")
            .attr("class", "bar")
            .attr("x", 0)
            .attr("y", (d: IBarItem) => this.yScale!(d.category))
            .attr("width", 0) // Start at 0, animate to final width
            .attr("height", this.yScale!.bandwidth())
            .attr("fill", (d: IBarItem) => this.getBarColor(d, data));

        // Apply event handlers to BOTH enter and update
        const allBars = barsEnter.merge(bars);

        allBars
            .on("mouseover", (event: MouseEvent, d: IBarItem) => {
                if (!tooltip) return;

                const tooltipText = labelResolver.resolveTooltip(
                    d,
                    settings
                );

                console.log("[Tooltip] Hovering over:", d.category, "text:", tooltipText);

                // Create HTML safely by appending spans
                const tooltipDiv = tooltip.node() as HTMLElement;
                // Clear previous content safely
                while (tooltipDiv.firstChild) {
                    tooltipDiv.removeChild(tooltipDiv.firstChild);
                }
                const lines = tooltipText.split("\n");
                lines.forEach((line, index) => {
                    if (index > 0) {
                        const br = document.createElement("br");
                        tooltipDiv.appendChild(br);
                    }
                    const span = document.createElement("span");
                    span.textContent = line;
                    tooltipDiv.appendChild(span);
                });

                // Get container bounds for relative positioning
                const containerRect = container.getBoundingClientRect();
                const tooltipRect = tooltipDiv.getBoundingClientRect();
                
                let x = (event as any).clientX - containerRect.left + 10;
                let y = (event as any).clientY - containerRect.top + 10;

                // Check if tooltip goes off right edge
                if (x + 250 > containerRect.width) {
                    x = Math.max(10, (event as any).clientX - containerRect.left - 260);
                }

                // Check if tooltip goes off bottom edge
                if (y + 80 > containerRect.height) {
                    y = Math.max(10, (event as any).clientY - containerRect.top - 90);
                }

                tooltip
                    .style("left", x + "px")
                    .style("top", y + "px")
                    .attr("class", "ranking-azabache-tooltip visible");
            })
            .on("mouseleave", () => {
                if (!tooltip) return;
                tooltip.attr("class", "ranking-azabache-tooltip hidden");
            })
            .on("click", (event: MouseEvent, d: IBarItem) => {
                console.log("[Selection] Clicked bar:", d.category);
                
                // Toggle selection on this bar
                this.selectedCategory = this.selectedCategory === d.category ? null : d.category;
                console.log("[Selection] Selected:", this.selectedCategory);
                
                // Re-render bars with highlighting
                this.applyBarHighlighting(mainGroup, data);
                
                // Apply Power BI filter (cross-filtering)
                this.applyPowerBIFilter(this.selectedCategory, data);
            });

        // Update: position and color
        allBars
            .attr("y", (d: IBarItem) => this.yScale!(d.category))
            .attr("height", this.yScale!.bandwidth())
            .attr("fill", (d: IBarItem) => this.getBarColor(d, data));
    }

    /**
     * Apply D3 transitions to bars
     * @private
     */
    private applyTransition(data: IChartData, duration: number): void {
        if (!this.svg || !this.xScale || !this.yScale) return;

        const mainGroup = this.svg.select<SVGGElement>("g.main-group");

        mainGroup
            .selectAll<SVGRectElement, IBarItem>("rect.bar")
            .transition()
            .duration(duration)
            .ease(d3.easeLinear)
            .attr("width", (d: IBarItem) => this.xScale!(d.value));
    }

    /**
     * Render axes (X and Y)
     * @private
     */
    private renderAxes(data: IChartData, dimensions: IDimensions): void {
        if (!this.svg || !this.xScale || !this.yScale) return;

        const mainGroup = this.svg.select<SVGGElement>("g.main-group");
        const margin = (mainGroup.node() as any).__margin as IMargin;
        const innerHeight = (mainGroup.node() as any).__innerHeight as number;

        const fontSize = this.settings.formattingCard.fontSize.value;
        const axisLabelSize = this.settings.axisLayoutCard.axisLabelSize.value;
        const showXAxis = this.settings.axisLayoutCard.showXAxis.value;
        const showYAxis = this.settings.axisLayoutCard.showYAxis.value;

        // Remove old axes
        mainGroup.selectAll("g.axis").remove();
        mainGroup.selectAll("g.axis-label").remove();

        // X Axis (bottom)
        if (showXAxis) {
            const xAxis = d3
                .axisBottom(this.xScale)
                .tickSize(4)
                .tickPadding(5);

            mainGroup
                .append("g")
                .attr("class", "axis x-axis")
                .attr("transform", `translate(0,${innerHeight})`)
                .call(xAxis)
                .style("font-size", `${axisLabelSize}px`);
        }

        // Y Axis (left)
        if (showYAxis) {
            const yAxis = d3.axisLeft(this.yScale).tickSize(0);

            mainGroup
                .append("g")
                .attr("class", "axis y-axis")
                .call(yAxis)
                .style("font-size", `${fontSize}px`);
        }
    }

    /**
     * Render value labels on bars
     * @private
     */
    private renderValueLabels(data: IChartData): void {
        if (!this.svg || !this.xScale || !this.yScale) return;

        const mainGroup = this.svg.select<SVGGElement>("g.main-group");
        const fontSize = this.settings.formattingCard.fontSize.value;

        // Remove old labels
        mainGroup.selectAll("text.bar-label").remove();

        // Create labels for each bar
        mainGroup
            .selectAll<SVGTextElement, IBarItem>("text.bar-label")
            .data(data.bars, (d: IBarItem) => d.category)
            .enter()
            .append("text")
            .attr("class", "bar-label")
            .attr("x", (d: IBarItem) => this.xScale!(d.value) + 5) // 5px right of bar end
            .attr("y", (d: IBarItem) => this.yScale!(d.category)! + this.yScale!.bandwidth() / 2)
            .attr("dy", "0.35em") // Vertical centering
            .attr("text-anchor", "start")
            .attr("font-size", `${fontSize}px`)
            .attr("fill", "#333")
            .attr("font-weight", "500")
            .text((d: IBarItem) => this.formatValueLabel(d.value));
    }

    /**
     * Format value for label display based on measure formatting settings
     * @private
     */
    private formatValueLabel(value: number): string {
        const numberFormat = this.settings.measureFormattingCard.numberFormat.value;
        const format = (typeof numberFormat === 'string' ? numberFormat : numberFormat.value) as string;
        const decimals = this.settings.measureFormattingCard.decimalPlaces.value;
        const useSeparator = this.settings.measureFormattingCard.useThousandsSeparator.value;

        let formatted = value.toFixed(decimals);

        if (useSeparator && format !== "percentage") {
            // Add thousands separator
            formatted = formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        }

        if (format === "auto") {
            // Auto format with K/M suffix
            if (value >= 1000000) {
                return (value / 1000000).toFixed(decimals) + "M";
            } else if (value >= 1000) {
                return (value / 1000).toFixed(decimals) + "K";
            }
            return formatted;
        } else if (format === "thousands") {
            return formatted;
        } else if (format === "percentage") {
            return formatted + "%";
        }

        // format === "none"
        return formatted;
    }

    /**
     * Determine bar color based on settings
     * @private
     */
    private getBarColor(item: IBarItem, data: IChartData): string {
        const fillRuleValue = this.settings.barColorsCard.fillRule.value;
        const fillRule = (typeof fillRuleValue === 'string' ? fillRuleValue : fillRuleValue.value) as string;
        const defaultColor = this.settings.barColorsCard.defaultColor.value.value ||
            "#0078D4";

        if (fillRule === "singleColor") {
            return defaultColor;
        }

        // variableByValue: color scale from light to dark
        if (data.bars.length === 0) return defaultColor;

        const maxValue = Math.max(...data.bars.map(b => b.value));
        const minValue = Math.min(...data.bars.map(b => b.value));

        if (maxValue === minValue) {
            // All same value, use single color
            return defaultColor;
        }

        const colorScale = d3
            .scaleLinear<string>()
            .domain([minValue, maxValue])
            .range(["#e8f0f8", "#0078D4"]);

        return colorScale(item.value);
    }

    /**
     * Calculate responsive margins
     * @private
     */
    private calculateMargins(data: IChartData): IMargin {
        const maxLabelLength = data.bars.length > 0
            ? Math.max(...data.bars.map(b => b.category.length))
            : 0;

        const estimatedLabelWidth = Math.max(100, maxLabelLength * 6);

        return {
            top: 20,
            right: 40,
            bottom: 40,
            left: Math.min(estimatedLabelWidth, 200)
        };
    }

    /**
     * Apply JSON filter to Power BI for cross-filtering
     * This works in older API versions (5.3.0+)
     * @private
     */
    private applyPowerBIFilter(selectedCategory: string | null, _data: IChartData): void {
        if (!this.host) return;

        const host = this.host as any;
        if (!host.applyJsonFilter) return;

        // Clear filter if no selection
        if (!selectedCategory) {
            try {
                host.applyJsonFilter(null, "general", "filter", 0);
                console.log("[Chart] Filter cleared");
            } catch (e) {
                console.warn("[Chart] Error clearing filter:", e);
            }
            return;
        }

        // Apply filter - try simple format first
        try {
            console.log("[Chart] Applying filter for:", selectedCategory);

            // Format 1: Simple (works in newer API versions)
            const filter = {
                target: {
                    table: this.dataViewTable || "Query1",
                    column: this.dataViewColumn || "Category"
                },
                operator: "In",
                values: [selectedCategory]
            };

            console.log("[Chart] Filter:", JSON.stringify(filter));
            host.applyJsonFilter(filter, "general", "filter", 1); // 1 = Merge
            console.log("[Chart] Filter applied successfully");

        } catch (error) {
            console.warn("[Chart] Filter failed:", error);
        }
    }

    private hostMethodsLogged = false;

    /**
     * Apply highlighting to bars based on selection
     * @private
     */
    private applyBarHighlighting(mainGroup: d3.Selection<SVGGElement, unknown, HTMLElement, unknown>, data: IChartData): void {
        if (!mainGroup) return;

        // Update all bars with highlighting
        mainGroup
            .selectAll<SVGRectElement, IBarItem>("rect.bar")
            .style("opacity", (d: IBarItem) => {
                if (this.selectedCategory === null) {
                    return 1.0; // No selection, all visible
                }
                return d.category === this.selectedCategory ? 1.0 : 0.3; // Highlight selected, dim others
            })
            .style("filter", (d: IBarItem) => {
                if (this.selectedCategory === null) {
                    return "brightness(1)";
                }
                return d.category === this.selectedCategory ? "brightness(1.1)" : "brightness(0.9)";
            });
    }

    /**
     * Render placeholder message for empty or invalid data
     * @private
     */
    private renderPlaceholder(message: string, dimensions: IDimensions): void {
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }

        const svg = d3
            .select(this.container)
            .append("svg")
            .attr("width", dimensions.width)
            .attr("height", dimensions.height);

        svg
            .append("text")
            .attr("x", dimensions.width / 2)
            .attr("y", dimensions.height / 2)
            .attr("text-anchor", "middle")
            .attr("dominant-baseline", "middle")
            .attr("font-size", "14px")
            .attr("fill", "#999")
            .text(message);
    }
}
