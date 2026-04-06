import { Visual } from "../../src/visual";
import powerbiVisualsApi from "powerbi-visuals-api";
import IVisualPlugin = powerbiVisualsApi.visuals.plugins.IVisualPlugin;
import VisualConstructorOptions = powerbiVisualsApi.extensibility.visual.VisualConstructorOptions;
import DialogConstructorOptions = powerbiVisualsApi.extensibility.visual.DialogConstructorOptions;
var powerbiKey: any = "powerbi";
var powerbi: any = window[powerbiKey];
var powerBIBarras7EE6388B159F43999D6666AA87887D1E: IVisualPlugin = {
    name: 'powerBIBarras7EE6388B159F43999D6666AA87887D1E',
    displayName: 'Ranking Azabache',
    class: 'Visual',
    apiVersion: '5.8.0',
    create: (options?: VisualConstructorOptions) => {
        if (Visual) {
            return new Visual(options);
        }
        throw 'Visual instance not found';
    },
    createModalDialog: (dialogId: string, options: DialogConstructorOptions, initialState: object) => {
        const dialogRegistry = (<any>globalThis).dialogRegistry;
        if (dialogId in dialogRegistry) {
            new dialogRegistry[dialogId](options, initialState);
        }
    },
    custom: true
};
if (typeof powerbi !== "undefined") {
    powerbi.visuals = powerbi.visuals || {};
    powerbi.visuals.plugins = powerbi.visuals.plugins || {};
    powerbi.visuals.plugins["powerBIBarras7EE6388B159F43999D6666AA87887D1E"] = powerBIBarras7EE6388B159F43999D6666AA87887D1E;
}
export default powerBIBarras7EE6388B159F43999D6666AA87887D1E;