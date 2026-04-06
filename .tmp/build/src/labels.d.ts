/**
 * Ranking Azabache — Tooltip Label Resolver
 *
 * Resolves custom label templates with token substitution
 */
import { IBarItem } from "./types";
import { VisualFormattingSettingsModel } from "./settings";
export declare class TooltipLabelResolver {
    /**
     * Resolve tooltip text by substituting tokens in templates
     * @param item Bar item to resolve labels for
     * @param settings Formatting settings containing label templates
     * @returns Formatted tooltip text (multiline)
     */
    resolveTooltip(item: IBarItem, settings: VisualFormattingSettingsModel): string;
    /**
     * Resolve a single template string with token substitution
     * @private
     */
    private resolveTemplate;
}
