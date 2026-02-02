import { tflProvider, initializeTflProvider } from "./extensions/tfl";

export const providers = [
    tflProvider
];

export const initializers = [
    initializeTflProvider
];

export default providers;
