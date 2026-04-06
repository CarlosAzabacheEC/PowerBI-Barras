import powerbi from "powerbi-visuals-api";
import "./../style/visual.less";
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
/**
 * Ranking Azabache NET — Main Visual Class
 *
 * Orchestrates data transformation and chart rendering pipeline
 */
export declare class Visual implements IVisual {
    private target;
    private host;
    private formattingSettings;
    private formattingSettingsService;
    private dataTransformer;
    private chartRenderer;
    constructor(options: VisualConstructorOptions);
    /**
     * Power BI update lifecycle — called when data or settings change
     */
    update(options: VisualUpdateOptions): void;
    /**
     * Returns properties pane formatting model
     * Called when properties pane opens or user edits a format property
     */
    getFormattingModel(): powerbi.visuals.FormattingModel;
    /**
     * Render error message
     * @private
     */
    private renderError;
}
