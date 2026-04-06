/*
 *  Power BI Visualizations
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

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

// ======================
// Card 1: Bar Colors
// ======================
class BarColorsSettings extends FormattingSettingsCard {
    defaultColor = new formattingSettings.ColorPicker({
        name: "defaultColor",
        displayName: "Default Color",
        value: { value: "#0078D4" }
    });

    fill = new formattingSettings.ColorPicker({
        name: "fill",
        displayName: "Fill (Fallback)",
        value: { value: "#0078D4" }
    });

    fillRule = new formattingSettings.ItemDropdown({
        name: "fillRule",
        displayName: "Fill Rule",
        value: { value: "singleColor", displayName: "Single Color" },
        items: [
            {value: "singleColor", displayName: "Single Color"},
            {value: "variableByValue", displayName: "Variable by Value"}
        ]
    });

    name: string = "barColors";
    displayName: string = "Bar Colors";
    slices: Array<FormattingSettingsSlice> = [
        this.defaultColor,
        this.fill,
        this.fillRule
    ];
}

// ======================
// Card 2: Formatting
// ======================
class FormattingCard extends FormattingSettingsCard {
    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Font Size",
        value: 12
    });

    labelDisplay = new formattingSettings.ItemDropdown({
        name: "labelDisplay",
        displayName: "Label Display",
        value: { value: "inline", displayName: "Inline" },
        items: [
            { value: "inline", displayName: "Inline" },
            { value: "axis", displayName: "Axis" },
            { value: "both", displayName: "Both" },
            { value: "none", displayName: "None" }
        ]
    });

    labelMaxWidth = new formattingSettings.NumUpDown({
        name: "labelMaxWidth",
        displayName: "Label Max Width (px)",
        value: 120
    });

    name: string = "formatting";
    displayName: string = "Formatting";
    slices: Array<FormattingSettingsSlice> = [
        this.fontSize,
        this.labelDisplay,
        this.labelMaxWidth
    ];
}

// ======================
// Card 3: Data Settings
// ======================
class DataSettingsCard extends FormattingSettingsCard {
    topN = new formattingSettings.NumUpDown({
        name: "topN",
        displayName: "Top N Categories",
        value: 100
    });

    showOthersGroup = new formattingSettings.ToggleSwitch({
        name: "showOthersGroup",
        displayName: "Show Others Group",
        value: true
    });

    sortOrder = new formattingSettings.ItemDropdown({
        name: "sortOrder",
        displayName: "Sort Order",
        value: { value: "descending", displayName: "Descending" },
        items: [
            { value: "descending", displayName: "Descending" },
            { value: "ascending", displayName: "Ascending" }
        ]
    });

    name: string = "dataSettings";
    displayName: string = "Data Settings";
    slices: Array<FormattingSettingsSlice> = [
        this.topN,
        this.showOthersGroup,
        this.sortOrder
    ];
}

// ======================
// Card 4: Tooltip Labels
// ======================
class TooltipLabelsSettings extends FormattingSettingsCard {
    categoryLabel = new formattingSettings.TextInput({
        name: "categoryLabel",
        displayName: "Category Label",
        value: "Category: {category}",
        placeholder: "Category: {category}"
    });

    valueLabel = new formattingSettings.TextInput({
        name: "valueLabel",
        displayName: "Value Label",
        value: "Value: {value}",
        placeholder: "Value: {value}"
    });

    percentageLabel = new formattingSettings.TextInput({
        name: "percentageLabel",
        displayName: "Percentage Label",
        value: "Percentage: {percentage}%",
        placeholder: "Percentage: {percentage}%"
    });

    name: string = "tooltipLabels";
    displayName: string = "Tooltip Labels";
    slices: Array<FormattingSettingsSlice> = [
        this.categoryLabel,
        this.valueLabel,
        this.percentageLabel
    ];
}

// ======================
// Card 5: Measure Formatting
// ======================
class MeasureFormattingSettings extends FormattingSettingsCard {
    decimalPlaces = new formattingSettings.NumUpDown({
        name: "decimalPlaces",
        displayName: "Decimal Places",
        value: 0
    });

    numberFormat = new formattingSettings.ItemDropdown({
        name: "numberFormat",
        displayName: "Number Format",
        value: { value: "auto", displayName: "Auto (K/M suffix)" },
        items: [
            { value: "auto", displayName: "Auto (K/M suffix)" },
            { value: "none", displayName: "No Formatting" },
            { value: "thousands", displayName: "Thousands Separator" },
            { value: "percentage", displayName: "Percentage" }
        ]
    });

    useThousandsSeparator = new formattingSettings.ToggleSwitch({
        name: "useThousandsSeparator",
        displayName: "Use Thousands Separator",
        value: true
    });

    name: string = "measureFormatting";
    displayName: string = "Measure Formatting";
    slices: Array<FormattingSettingsSlice> = [
        this.decimalPlaces,
        this.numberFormat,
        this.useThousandsSeparator
    ];
}

// ======================
// Card 6: Axis Layout
// ======================
class AxisLayoutSettings extends FormattingSettingsCard {
    showXAxis = new formattingSettings.ToggleSwitch({
        name: "showXAxis",
        displayName: "Show X Axis",
        value: true
    });

    showYAxis = new formattingSettings.ToggleSwitch({
        name: "showYAxis",
        displayName: "Show Y Axis",
        value: true
    });

    axisLabelSize = new formattingSettings.NumUpDown({
        name: "axisLabelSize",
        displayName: "Axis Label Size",
        value: 10
    });

    name: string = "axisLayout";
    displayName: string = "Axis Layout";
    slices: Array<FormattingSettingsSlice> = [
        this.showXAxis,
        this.showYAxis,
        this.axisLabelSize
    ];
}

/**
 * Visual settings model class combining all 6 formatting cards
 */
export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    barColorsCard = new BarColorsSettings();
    formattingCard = new FormattingCard();
    dataSettingsCard = new DataSettingsCard();
    tooltipLabelsCard = new TooltipLabelsSettings();
    measureFormattingCard = new MeasureFormattingSettings();
    axisLayoutCard = new AxisLayoutSettings();

    cards = [
        this.barColorsCard,
        this.formattingCard,
        this.dataSettingsCard,
        this.tooltipLabelsCard,
        this.measureFormattingCard,
        this.axisLayoutCard
    ];
}
