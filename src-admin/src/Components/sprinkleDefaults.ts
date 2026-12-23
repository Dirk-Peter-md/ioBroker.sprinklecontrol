export interface SprinkleEntry {
    enabled: boolean;
    sprinkleName: string;
    name: string;
    triggerID?: string;
    startTimeSelection: 'firstStartTime' | 'secondStartTime';
    wateringTime: number;
    wateringAdd: number;
    wateringIntervalOff: number;
    wateringIntervalOn: number;
    addWateringTime: number;
    addTriggersIrrigation: number;
    maxSoilMoistureIrrigation: number;
    maxSoilMoistureRainPct: number;
    triggersIrrigation: number;
    pipeFlow: number;
    booster: boolean;
    endIrrigation: boolean;
    methodControlSM: 'calculation' | 'bistable' | 'analog' | 'fixDay';
    inGreenhouse: boolean;
    triggerSM: string;
    analogZPct: number;
    analogOHPct: number;
    startDay: 'threeRd' | 'twoNd' | 'fixDay';
    sun: boolean;
    mon: boolean;
    tue: boolean;
    wed: boolean;
    thur: boolean;
    fri: boolean;
    sat: boolean;
}

export const START_TIME_OPTIONS = [
    { value: 'firstStartTime', label: '1. Start time (including holiday and weekend schedule)' },
    { value: 'secondStartTime', label: '2. Start time' },
];

export const METHOD_CONTROL_SM_OPTIONS = [
    { value: 'calculation', label: 'Calculation of evaporation' },
    { value: 'bistable', label: 'Soil moisture sensor bistable' },
    { value: 'analog', label: 'Soil moisture sensor analog' },
    { value: 'fixDay', label: 'Start on fixed days of the week (without sensors)' },
];

export const START_DAY_OPTIONS = [
    { value: 'threeRd', label: 'Three days of rhythm' },
    { value: 'twoNd', label: 'Every second day' },
    { value: 'fixDay', label: 'Start on fixed days' },
];

export function toStr(val: unknown): string {
    return typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean' ? String(val) : '';
}

export function getNewSprinkler(defaultName: string): SprinkleEntry {
    return {
        enabled: true,
        sprinkleName: defaultName,
        name: '',
        triggerID: '',
        startTimeSelection: 'firstStartTime',
        wateringTime: 20,
        wateringAdd: 200,
        wateringIntervalOff: 0,
        wateringIntervalOn: 0,
        addWateringTime: 0,
        addTriggersIrrigation: 50,
        maxSoilMoistureIrrigation: 8,
        maxSoilMoistureRainPct: 120,
        triggersIrrigation: 50,
        pipeFlow: 700,
        booster: false,
        endIrrigation: true,
        methodControlSM: 'calculation',
        inGreenhouse: false,
        triggerSM: '',
        analogZPct: 0,
        analogOHPct: 100,
        startDay: 'threeRd',
        sun: false,
        mon: false,
        tue: false,
        wed: false,
        thur: false,
        fri: false,
        sat: false,
    };
}
