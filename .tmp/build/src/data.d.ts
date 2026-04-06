/**
 * Ranking Azabache — Data Transformation Module
 *
 * Handles data extraction, validation, sorting, topN filtering, and percentage calculation
 */
import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;
import { IChartData } from "./types";
import { VisualFormattingSettingsModel } from "./settings";
export declare class DataTransformer {
    /**
     * Validates DataView for required structure
     * @param dataView Power BI DataView
     * @returns Validation result with error message if invalid
     */
    validateData(dataView: DataView): {
        valid: boolean;
        error?: string;
    };
    /**
     * Main transformation pipeline: extract → validate → sort → topN → percentages
     * @param dataView Power BI DataView
     * @param settings Formatting settings
     * @param host Optional host to create selectionIds for cross-filtering
     * @returns Transformed data ready for rendering
     */
    transform(dataView: DataView, settings: VisualFormattingSettingsModel, host?: powerbi.extensibility.visual.IVisualHost): IChartData;
    /**
     * Create a selection ID for a specific category (for cross-filtering)
     * @private
     */
    private createSelectionId;
    /**
     * Extract category names from DataView
     * @private
     */
    private extractCategories;
    /**
     * Extract measure values from DataView
     * @private
     */
    private extractValues;
    /**
     * Sort bars by value
     * @private
     */
    private sort;
    /**
     * Apply topN filtering with optional "Others" grouping
     * @private
     */
    private applyTopN;
    /**
     * Calculate percentage of total for each bar
     * @private
     */
    private calculatePercentages;
}
