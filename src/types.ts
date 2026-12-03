// Types and interfaces for the Habit Tracker plugin

export interface HabitConfig {
    propertyName: string;
    displayName: string;
    widget: "checkbox" | "number" | "multitext" | "text";
    target?: number;
    isTotal: boolean;
    order: number;
    ignored: boolean;
    showInStatusBar: boolean;
    // Multitext-specific settings
    sortMode?: "alphabetical" | "frequency" | "first_occurrence";
    limitValues?: number;
    multitextNoLabel?: boolean; // When true, values are displayed in order without a label column
    // Goal-based success (instead of count targets)
    goalValues?: string[]; // multitext: required value set; text: acceptable exact values
    evalMode?: "count" | "goal" | "notempty"; // multitext: count | goal; text: notempty | goal
}

export interface PluginSettings {
    baseDirectory: string;
    dateFormatPattern: string;
    dailyNoteTemplate: string;
    selectedTimeSpan: string;
    trackedHabits: HabitConfig[];
    showStreaks: boolean;
    refreshInterval: number;
    scrollToTop: boolean;
    scrollToTopInterval: number;
    scrollToOffset: number;
    showStatusBar: boolean;
    showHabitStats: boolean;
    showFailuresRed: boolean;
    showNumberAsBattery: boolean;
    statusBarClickOpensPanel: boolean;
    customDailyNoteCommand: string;
    sidepanelHoverDateFormat: string;
    showWeekDivider: boolean;
}

export interface Habits {
    [habitName: string]: boolean | number | string | null;
}

export interface DayData {
    date: string;
    dateIso: string;
    filePath: string;
    exists: boolean;
    habits: Habits;
    // Store raw multitext arrays for detailed tracking
    multitextValues?: Record<string, string[]>;
}

export type HabitData = Array<DayData>;

export interface MultitextValueData {
    value: string;
    count: number;
    firstOccurrenceIndex: number;
}

export interface HabitStats {
    habitName: string;
    totalDays: number;
    successfulDays: number;
    successRate: number;
    currentStreak: number;
    longestStreak: number;
    averageValue?: number;
    totalValue?: number;
    targetAchievement?: number;
}

export interface TimeSpanOption {
    label: string;
    days: number;
    key: string;
}

export const TIME_SPANS: TimeSpanOption[] = [
    { label: "7 Days", days: 7, key: "week" },
    { label: "21 Days", days: 21, key: "21days" },
    { label: "30 Days", days: 30, key: "month" },
    // { label: "90 Days", days: 90, key: "quarter" }
];

export const DEFAULT_SETTINGS: PluginSettings = {
    baseDirectory: "Journal",
    dateFormatPattern: "YYYY/YYYY-MM/YYYY-MM-DD dddd",
    dailyNoteTemplate: "",
    selectedTimeSpan: "21days",
    trackedHabits: [],
    showStreaks: true,
    refreshInterval: 1000,
    scrollToTop: true,
    scrollToTopInterval: 0,
    scrollToOffset: 600,
    showStatusBar: true,
    showHabitStats: true,
    showFailuresRed: true,
    showNumberAsBattery: true,
    statusBarClickOpensPanel: true,
    customDailyNoteCommand: "",
    sidepanelHoverDateFormat: "dddd, DD.MM.YYYY",
    showWeekDivider: true,
};

export const VIEW_TYPE_HABIT_TRACKER = "habit-tracker-view";
