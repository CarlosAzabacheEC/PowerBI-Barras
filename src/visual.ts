/*
 *  Power BI Visual CLI
 *
 *  Copyright (c) Microsoft Corporation
 *  All rights reserved.
 *  MIT License
 *
 *  Permission is hereby granted, free of charge, to any person obtaining a copy
 *  of this software and associated documentation files (the ""Software""), to deal
 *  in the Software without restriction, including without limitation the rights
 *  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *  copies of the Software, and to permit persons to whom the Software is
 *  furnished to do so, subject to the following conditions:
 *
 *  The above copyright notice and this permission notice shall be included in
 *  all copies or substantial portions of the Software.
 *
 *  THE SOFTWARE IS PROVIDED *AS IS*, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 *  THE SOFTWARE.
 */
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";

import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;

import { VisualFormattingSettingsModel } from "./settings";
import { DataTransformer } from "./data";
import { ChartRenderer } from "./chart"

/**
 * Ranking Azabache NET — Main Visual Class
 * 
 * Orchestrates data transformation and chart rendering pipeline
 */
export class Visual implements IVisual {
    private target: HTMLElement;
    private host: powerbi.extensibility.visual.IVisualHost;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;
    private dataTransformer: DataTransformer;
    private chartRenderer: ChartRenderer | null = null;

    constructor(options: VisualConstructorOptions) {
        console.log("Ranking Azabache Visual constructor", options);
        this.formattingSettingsService = new FormattingSettingsService();
        this.target = options.element;
        this.host = options.host;

        // Initialize with default settings
        this.formattingSettings = new VisualFormattingSettingsModel();

        // Initialize data transformer (no UI dependency)
        this.dataTransformer = new DataTransformer();

        // Clear and prepare container
        while (this.target.firstChild) {
            this.target.removeChild(this.target.firstChild);
        }
        this.target.style.display = "flex";
        this.target.style.flexDirection = "column";
        this.target.style.width = "100%";
        this.target.style.height = "100%";
    }

    /**
     * Power BI update lifecycle — called when data or settings change
     */
    public update(options: VisualUpdateOptions) {
        // Populate formatting settings from DataView
        if (options.dataViews && options.dataViews.length > 0) {
            const newSettings = this.formattingSettingsService.populateFormattingSettingsModel(
                VisualFormattingSettingsModel,
                options.dataViews[0]
            );
            // Use new settings if available, else keep defaults
            if (newSettings) {
                this.formattingSettings = newSettings;
            }
        }

        console.log("===== RANKING AZABACHE UPDATE =====");
        console.log("DataViews count:", options.dataViews?.length);
        console.log("Viewport:", options.viewport);
        console.log("FormattingSettings:", this.formattingSettings);
        console.log("sortOrder:", this.formattingSettings.dataSettingsCard.sortOrder.value);
        console.log("topN:", this.formattingSettings.dataSettingsCard.topN.value);

        // Validate data
        const validation = this.dataTransformer.validateData(
            options.dataViews[0]
        );

        console.log("Validation result:", validation);

        if (!validation.valid) {
            this.renderError(validation.error || "No data available");
            return;
        }

        // Transform data
        const chartData = this.dataTransformer.transform(
            options.dataViews[0],
            this.formattingSettings,
            this.host
        );

        console.log("Chart data:", chartData);
        console.log("Bars count:", chartData.bars?.length || 0);
        if (chartData.bars && chartData.bars.length > 0) {
            console.log("First bar:", chartData.bars[0]);
            console.log("Bar values:", chartData.bars.map(b => ({ category: b.category, value: b.value })));
        }

        // Initialize chart renderer if needed (only first time)
        if (!this.chartRenderer) {
            console.log("Creating new ChartRenderer");
            this.chartRenderer = new ChartRenderer(
                this.target,
                this.formattingSettings,
                this.host
            );
        } else {
            // Update settings on existing renderer
            this.chartRenderer.updateSettings(this.formattingSettings);
        }

        // Extract and pass DataView metadata for filtering
        const dataView = options.dataViews[0];
        let tableName: string | null = null;
        let columnName: string | null = null;

        console.log("[Visual] === Extracting DataView Metadata ===");
        console.log("[Visual] Full DataView structure:", {
            hasCategorical: !!dataView.categorical,
            hasMetadata: !!dataView.metadata,
            categoriesCount: dataView.categorical?.categories?.length || 0,
            valuesCount: dataView.categorical?.values?.length || 0
        });

        // Helper function to extract table name from queryName
        const extractTableFromQueryName = (queryName: string): string | null => {
            // Format 1: "Table/Column"
            if (queryName.includes("/")) {
                const parts = queryName.split("/");
                return parts[0] || null;
            }
            // Format 2: "DatasetName.TableName[Column]"
            if (queryName.includes("[") && queryName.includes("]")) {
                const match = queryName.match(/^([^.\[]+)\.([^\[]+)\[/);
                if (match) return match[2];
            }
            return null;
        };

        if (dataView.categorical && dataView.categorical.categories && dataView.categorical.categories[0]) {
            const category = dataView.categorical.categories[0];
            const source = (category as any).source;
            
            console.log("[Visual] === Category Source Properties ===");
            if (source) {
                console.log("[Visual] source.displayName:", source.displayName);
                console.log("[Visual] source.queryName:", source.queryName);
                console.log("[Visual] source.entityName:", source.entityName);
                console.log("[Visual] source.index:", source.index);
                console.log("[Visual] source.type:", source.type);
                
                // Try to extract table name
                if (source.queryName) {
                    tableName = extractTableFromQueryName(source.queryName) || tableName;
                }
                if (source.displayName && !columnName) {
                    columnName = source.displayName;
                }
                if (source.entityName && !tableName) {
                    tableName = source.entityName;
                }
            }
        }

        // Try to extract from metadata.columns
        console.log("[Visual] === Checking metadata.columns ===");
        if (dataView.metadata && (dataView.metadata as any).columns) {
            const columns = (dataView.metadata as any).columns;
            console.log("[Visual] Total columns in metadata:", columns.length);
            
            columns.forEach((col: any, idx: number) => {
                console.log(`[Visual] Column ${idx}:`, {
                    displayName: col.displayName,
                    queryName: col.queryName,
                    rolesIndex: col.roles,
                    type: col.type
                });
                
                // Look for a column with "general" role (category column)
                if (col.roles && col.roles.general) {
                    const extractedTable = extractTableFromQueryName(col.queryName);
                    if (extractedTable && !tableName) {
                        tableName = extractedTable;
                        console.log("[Visual] ✓ Found table from metadata column:", tableName);
                    }
                    if (!columnName) {
                        columnName = col.displayName || col.queryName;
                    }
                }
            });
        }

        // Try alternative sources
        console.log("[Visual] === Alternative Extraction Methods ===");
        
        // Check if there's a categorical source we missed
        if (dataView.categorical) {
            const cat = dataView.categorical;
            
            // Check values (measures) for table info
            if (cat.values && cat.values[0]) {
                const valueSource = (cat.values[0] as any).source;
                if (valueSource?.queryName) {
                    const tableFromValue = extractTableFromQueryName(valueSource.queryName);
                    if (tableFromValue && !tableName) {
                        tableName = tableFromValue;
                        console.log("[Visual] ✓ Found table from values source:", tableName);
                    }
                }
            }
        }

        // Final fallback with smart detection
        if (!tableName) {
            // Try to find the ACTUAL table name from any available source
            const allPossibleTables = new Set<string>();
            
            if (dataView.metadata && (dataView.metadata as any).columns) {
                (dataView.metadata as any).columns.forEach((col: any) => {
                    const table = extractTableFromQueryName(col.queryName);
                    if (table) allPossibleTables.add(table);
                });
            }
            
            if (allPossibleTables.size > 0) {
                tableName = Array.from(allPossibleTables)[0];
                console.log("[Visual] ⚠️ Using detected table name:", tableName);
                console.log("[Visual] Other possible tables:", Array.from(allPossibleTables));
            } else {
                tableName = "Query1"; // Last resort fallback
                console.log("[Visual] ⚠️ No table detected, using fallback: Query1");
            }
        }

        console.log("[Visual] === Final Extracted Metadata ===");
        console.log("[Visual] Table:", tableName);
        console.log("[Visual] Column:", columnName);

        if (this.chartRenderer && (tableName || columnName)) {
            this.chartRenderer.setDataViewMetadata(tableName, columnName);
        }

        // Render chart
        const dimensions = {
            width: options.viewport.width,
            height: options.viewport.height
        };

        console.log("Calling render with dimensions:", dimensions);
        this.chartRenderer.render(chartData, dimensions);
        console.log("===== UPDATE COMPLETE =====");
    }

    /**
     * Returns properties pane formatting model
     * Called when properties pane opens or user edits a format property
     */
    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(
            this.formattingSettings
        );
    }

    /**
     * Render error message
     * @private
     */
    private renderError(message: string): void {
        while (this.target.firstChild) {
            this.target.removeChild(this.target.firstChild);
        }

        const errorDiv = document.createElement("div");
        errorDiv.style.display = "flex";
        errorDiv.style.alignItems = "center";
        errorDiv.style.justifyContent = "center";
        errorDiv.style.width = "100%";
        errorDiv.style.height = "100%";
        errorDiv.style.color = "#999";
        errorDiv.style.fontSize = "14px";
        errorDiv.textContent = message;

        this.target.appendChild(errorDiv);
        console.warn("Ranking Azabache: " + message);
    }
}