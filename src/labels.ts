/**
 * Ranking Azabache — Tooltip Label Resolver
 * 
 * Resolves custom label templates with token substitution
 */

import { IBarItem } from "./types";
import { VisualFormattingSettingsModel } from "./settings";

export class TooltipLabelResolver {
    /**
     * Resolve tooltip text by substituting tokens in templates
     * @param item Bar item to resolve labels for
     * @param settings Formatting settings containing label templates
     * @returns Formatted tooltip text (multiline)
     */
    resolveTooltip(
        item: IBarItem,
        settings: VisualFormattingSettingsModel
    ): string {
        const categoryLabel = this.resolveTemplate(
            settings.tooltipLabelsCard.categoryLabel.value,
            item
        );
        const valueLabel = this.resolveTemplate(
            settings.tooltipLabelsCard.valueLabel.value,
            item
        );
        const percentageLabel = this.resolveTemplate(
            settings.tooltipLabelsCard.percentageLabel.value,
            item
        );

        return [categoryLabel, valueLabel, percentageLabel].join("\n");
    }

    /**
     * Resolve a single template string with token substitution
     * @private
     */
    private resolveTemplate(template: string, item: IBarItem): string {
        let result = template;

        // Replace {category} token
        result = result.replace(/{category}/g, item.category);

        // Replace {value} token
        result = result.replace(/{value}/g, String(item.value));

        // Replace {percentage} token
        result = result.replace(/{percentage}/g, String(item.percentage));

        // Invalid tokens are left as-is (no error)
        return result;
    }
}
