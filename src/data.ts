/**
 * Ranking Azabache — Data Transformation Module
 * 
 * Handles data extraction, validation, sorting, topN filtering, and percentage calculation
 */

import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;

import { IBarItem, IChartData } from "./types";
import { VisualFormattingSettingsModel } from "./settings";

export class DataTransformer {
    /**
     * Validates DataView for required structure
     * @param dataView Power BI DataView
     * @returns Validation result with error message if invalid
     */
    validateData(dataView: DataView): { valid: boolean; error?: string } {
        if (!dataView || !dataView.categorical) {
            return { valid: false, error: "No data available" };
        }

        const categorical = dataView.categorical;

        if (
            !categorical.categories ||
            categorical.categories.length === 0 ||
            categorical.categories[0].values.length === 0
        ) {
            return { valid: false, error: "No categories found" };
        }

        if (!categorical.values || categorical.values.length === 0) {
            return { valid: false, error: "No measure values found" };
        }

        return { valid: true };
    }

    /**
     * Main transformation pipeline: extract → validate → sort → topN → percentages
     * @param dataView Power BI DataView
     * @param settings Formatting settings
     * @param host Optional host to create selectionIds for cross-filtering
     * @returns Transformed data ready for rendering
     */
    transform(
        dataView: DataView,
        settings: VisualFormattingSettingsModel,
        host?: powerbi.extensibility.visual.IVisualHost
    ): IChartData {
        const validation = this.validateData(dataView);
        if (!validation.valid) {
            // Return empty chart data on validation failure
            return {
                bars: [],
                total: 0,
                metadata: {
                    topN: settings.dataSettingsCard.topN.value,
                    sortOrder: settings.dataSettingsCard.sortOrder.value as unknown as "ascending" | "descending",
                    isOthersGrouped: false
                }
            };
        }

        const categories = this.extractCategories(dataView);
        const values = this.extractValues(dataView);

        // Create bar items with initial data
        let bars: IBarItem[] = categories.map((category, index) => ({
            category,
            value: values[index] || 0,
            percentage: 0,
            isOthersGroup: false,
            selectionId: host ? this.createSelectionId(host, dataView, index) : undefined
        }));

        // Sort by measure value
        const sortOrderProp = settings.dataSettingsCard.sortOrder.value;
        // sortOrder.value is { value: "descending", displayName: "..." }
        const sortOrderStr = (sortOrderProp && typeof sortOrderProp === 'object' && 'value' in sortOrderProp) 
            ? (sortOrderProp as any).value 
            : 'descending';
        const sortOrder = sortOrderStr as "ascending" | "descending";
        console.log("[DataTransformer] sortOrder prop:", sortOrderProp, "extracted:", sortOrder);
        bars = this.sort(bars, sortOrder);

        // Apply topN with optional "Others" grouping
        const topN = settings.dataSettingsCard.topN.value;
        const showOthersGroup = settings.dataSettingsCard.showOthersGroup.value;
        bars = this.applyTopN(bars, topN, showOthersGroup);

        // Calculate percentages
        bars = this.calculatePercentages(bars);

        // Calculate total
        const total = bars.reduce((sum, bar) => sum + bar.value, 0);

        return {
            bars,
            total,
            metadata: {
                topN,
                sortOrder,
                isOthersGrouped: showOthersGroup && bars.some(b => b.isOthersGroup)
            }
        };
    }

    /**
     * Create a selection ID for a specific category (for cross-filtering)
     * @private
     */
    private createSelectionId(
        host: powerbi.extensibility.visual.IVisualHost,
        dataView: DataView,
        index: number
    ): any {
        try {
            const categorical = dataView.categorical;
            if (!categorical.categories || !categorical.categories[0]) {
                return undefined;
            }

            const category = categorical.categories[0];
            const categoryIdentity = category.identity && category.identity[index];

            if (!categoryIdentity) {
                return undefined;
            }

            // Use selectionIdBuilder to create a unique ID for this category
            const builder = host.createSelectionIdBuilder();
            builder.withCategory(category, index);
            return builder.createSelectionId();
        } catch (error) {
            console.warn("[DataTransformer] Failed to create selectionId:", error);
            return undefined;
        }
    }

    /**
     * Extract category names from DataView
     * @private
     */
    private extractCategories(dataView: DataView): string[] {
        const categorical = dataView.categorical;
        if (!categorical.categories || categorical.categories.length === 0) {
            return [];
        }

        return categorical.categories[0].values.map(v => String(v || ""));
    }

    /**
     * Extract measure values from DataView
     * @private
     */
    private extractValues(dataView: DataView): number[] {
        const categorical = dataView.categorical;
        if (!categorical.values || categorical.values.length === 0) {
            return [];
        }

        return categorical.values[0].values.map(v => {
            const num = Number(v);
            // Filter out NaN and negative values
            return isNaN(num) || num < 0 ? 0 : num;
        }) as number[];
    }

    /**
     * Sort bars by value
     * @private
     */
    private sort(
        bars: IBarItem[],
        order: "ascending" | "descending"
    ): IBarItem[] {
        const sorted = [...bars];
        if (order === "descending") {
            sorted.sort((a, b) => b.value - a.value);
        } else {
            sorted.sort((a, b) => a.value - b.value);
        }
        console.log("[DataTransformer.sort] Order:", order, "Sorted:", sorted.map(b => ({ cat: b.category, val: b.value })));
        return sorted;
    }

    /**
     * Apply topN filtering with optional "Others" grouping
     * @private
     */
    private applyTopN(
        bars: IBarItem[],
        topN: number,
        showOthersGroup: boolean
    ): IBarItem[] {
        if (topN >= bars.length) {
            // No filtering needed
            return bars;
        }

        const top = bars.slice(0, topN);
        const remaining = bars.slice(topN);

        if (showOthersGroup && remaining.length > 0) {
            const othersValue = remaining.reduce((sum, bar) => sum + bar.value, 0);
            const othersBar: IBarItem = {
                category: "Others",
                value: othersValue,
                percentage: 0,
                isOthersGroup: true
            };
            top.push(othersBar);
        }

        return top;
    }

    /**
     * Calculate percentage of total for each bar
     * @private
     */
    private calculatePercentages(bars: IBarItem[]): IBarItem[] {
        const total = bars.reduce((sum, bar) => sum + bar.value, 0);

        if (total === 0) {
            return bars.map(bar => ({
                ...bar,
                percentage: 0
            }));
        }

        return bars.map(bar => ({
            ...bar,
            percentage: Math.round((bar.value / total) * 100 * 10) / 10 // Round to 1 decimal
        }));
    }
}
