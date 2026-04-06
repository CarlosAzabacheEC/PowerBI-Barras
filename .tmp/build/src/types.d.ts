/**
 * Ranking Azabache — Shared TypeScript Interfaces
 *
 * Core data structures for the bar chart visualization pipeline
 */
/**
 * Represents a single bar item in the chart
 */
export interface IBarItem {
    /** Category name or label */
    category: string;
    /** Numeric value for this bar */
    value: number;
    /** Percentage of total visible values (0–100) */
    percentage: number;
    /** true if this bar represents grouped "Others" category */
    isOthersGroup: boolean;
    /** Power BI selection ID for cross-filtering (optional) */
    selectionId?: any;
}
/**
 * Transformed data ready for rendering by ChartRenderer
 */
export interface IChartData {
    /** Array of bars to render */
    bars: IBarItem[];
    /** Total sum of all visible bar values */
    total: number;
    /** Metadata about the transformation */
    metadata: {
        /** topN setting applied during transformation */
        topN: number;
        /** Sort order used */
        sortOrder: "ascending" | "descending";
        /** Whether "Others" group was created */
        isOthersGrouped: boolean;
    };
}
/**
 * SVG container dimensions
 */
export interface IDimensions {
    /** Width in pixels */
    width: number;
    /** Height in pixels */
    height: number;
}
/**
 * D3 margin object for chart layout
 */
export interface IMargin {
    /** Top margin */
    top: number;
    /** Right margin */
    right: number;
    /** Bottom margin */
    bottom: number;
    /** Left margin (usually largest to fit axis labels) */
    left: number;
}
/**
 * Selection state management for drill-through and linked selections
 */
export interface ISelectionContext {
    /** Unique identifier for this bar in Power BI selection context */
    selectionId: any;
    /** Whether this bar is currently selected */
    isSelected: boolean;
    /** Whether this bar is highlighted (linked selection from another visual) */
    isHighlighted: boolean;
}
/**
 * High contrast mode configuration
 */
export interface IHighContrastConfig {
    /** Whether high contrast mode is enabled */
    isEnabled: boolean;
    /** Foreground color for high contrast mode */
    foreground: string;
    /** Background color for high contrast mode */
    background: string;
    /** Alternative color for contrast */
    alternateForeground: string;
}
