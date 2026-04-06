import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;
declare class BarColorsSettings extends FormattingSettingsCard {
    defaultColor: formattingSettings.ColorPicker;
    fill: formattingSettings.ColorPicker;
    fillRule: formattingSettings.ItemDropdown;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
declare class FormattingCard extends FormattingSettingsCard {
    fontSize: formattingSettings.NumUpDown;
    labelDisplay: formattingSettings.ItemDropdown;
    labelMaxWidth: formattingSettings.NumUpDown;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
declare class DataSettingsCard extends FormattingSettingsCard {
    topN: formattingSettings.NumUpDown;
    showOthersGroup: formattingSettings.ToggleSwitch;
    sortOrder: formattingSettings.ItemDropdown;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
declare class TooltipLabelsSettings extends FormattingSettingsCard {
    categoryLabel: formattingSettings.TextInput;
    valueLabel: formattingSettings.TextInput;
    percentageLabel: formattingSettings.TextInput;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
declare class MeasureFormattingSettings extends FormattingSettingsCard {
    decimalPlaces: formattingSettings.NumUpDown;
    numberFormat: formattingSettings.ItemDropdown;
    useThousandsSeparator: formattingSettings.ToggleSwitch;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
declare class AxisLayoutSettings extends FormattingSettingsCard {
    showXAxis: formattingSettings.ToggleSwitch;
    showYAxis: formattingSettings.ToggleSwitch;
    axisLabelSize: formattingSettings.NumUpDown;
    name: string;
    displayName: string;
    slices: Array<FormattingSettingsSlice>;
}
/**
 * Visual settings model class combining all 6 formatting cards
 */
export declare class VisualFormattingSettingsModel extends FormattingSettingsModel {
    barColorsCard: BarColorsSettings;
    formattingCard: FormattingCard;
    dataSettingsCard: DataSettingsCard;
    tooltipLabelsCard: TooltipLabelsSettings;
    measureFormattingCard: MeasureFormattingSettings;
    axisLayoutCard: AxisLayoutSettings;
    cards: (BarColorsSettings | FormattingCard | DataSettingsCard | TooltipLabelsSettings | MeasureFormattingSettings | AxisLayoutSettings)[];
}
export {};
