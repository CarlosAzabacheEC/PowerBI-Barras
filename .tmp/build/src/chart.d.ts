/**
 * Ranking Azabache — D3 Chart Rendering Engine
 *
 * Handles SVG lifecycle, scales, bar rendering, animations, and responsive sizing
 */
import powerbi from "powerbi-visuals-api";
import { IChartData, IDimensions } from "./types";
import { VisualFormattingSettingsModel } from "./settings";
export declare class ChartRenderer {
    private container;
    private scrollWrapper;
    private svg;
    private xScale;
    private yScale;
    private settings;
    private labelResolver;
    private tooltip;
    private prevDimensions;
    private host;
    private selectedCategory;
    private dataViewTable;
    private dataViewColumn;
    constructor(container: HTMLElement, settings: VisualFormattingSettingsModel, host?: powerbi.extensibility.visual.IVisualHost);
    /**
     * Update settings (called when properties panel changes)
     * @public
     */
    updateSettings(newSettings: VisualFormattingSettingsModel): void;
    /**
     * Set DataView metadata for filtering
     * @public
     */
    setDataViewMetadata(tableName: string | null, columnName: string | null): void;
    /**
     * Main render method
     * @param data Transformed chart data
     * @param dimensions SVG dimensions
     */
    render(data: IChartData, dimensions: IDimensions): void;
    /**
     * Update D3 scales based on data and dimensions
     * @private
     */
    private updateScales;
    /**
     * Bind bar data to SVG rects (enter/update/exit pattern)
     * @private
     */
    private bindBarSelection;
    /**
     * Apply D3 transitions to bars
     * @private
     */
    private applyTransition;
    /**
     * Render axes (X and Y)
     * @private
     */
    private renderAxes;
    /**
     * Render value labels on bars
     * @private
     */
    private renderValueLabels;
    /**
     * Format value for label display based on measure formatting settings
     * @private
     */
    private formatValueLabel;
    /**
     * Determine bar color based on settings
     * @private
     */
    private getBarColor;
    /**
     * Calculate responsive margins
     * @private
     */
    private calculateMargins;
    /**
     * Apply JSON filter to Power BI for cross-filtering
     * This works in older API versions (5.3.0+)
     * @private
     */
    private applyPowerBIFilter;
    private hostMethodsLogged;
    /**
     * Apply highlighting to bars based on selection
     * @private
     */
    private applyBarHighlighting;
    /**
     * Render placeholder message for empty or invalid data
     * @private
     */
    private renderPlaceholder;
}
