import { App, TFile } from "obsidian";
import { HabitData, PluginSettings, TIME_SPANS, Habits } from "./types";
import { handleError, processPropertyValue, generateDailyNotePath } from "./utils";

export class HabitDataProcessor {
    app: App;
    settings: PluginSettings;

    constructor(app: App, settings: PluginSettings) {
        this.app = app;
        this.settings = settings;
    }

    async extractHabitData(timeSpanKey: string): Promise<HabitData> {
        const timeSpan = TIME_SPANS.find((ts) => ts.key === timeSpanKey);
        if (!timeSpan) {
            handleError(`Invalid timespan: ${timeSpanKey}`);
            return [];
        }

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - timeSpan.days + 1);

        // const filePaths: string[] = [];
        const current = window.moment(startDate);
        const end = window.moment(endDate);

        const habitData: HabitData = [];

        // Initialize all tracked habits as null (missing)
        const defaultHabits: Habits = {};
        this.settings.trackedHabits.forEach((habit) => {
            defaultHabits[habit.propertyName] = null;
        });

        while (current.isSameOrBefore(end)) {
            const expectedPath = generateDailyNotePath(current, this.settings);
            // filePaths.push(expectedPath);
            const dateIso = current.format("YYYY-MM-DD");
            // const dateStr = current.format("dddd, YYYY-MM-DD");
            const dateStr = current.format("dddd, DD.MM.YYYY");

            const fileHandler = this.app.vault.getFileByPath(expectedPath);

            const currHabits = { ...defaultHabits };
            const multitextValues: Record<string, string[]> = {};

            let fileExists = false;
            if (fileHandler && fileHandler instanceof TFile) {
                fileExists = true;

                try {
                    const metadata = this.app.metadataCache.getFileCache(fileHandler);
                    if (metadata?.frontmatter) {
                        // Process each tracked habit
                        for (const habit of this.settings.trackedHabits) {
                            const rawValue = metadata.frontmatter[habit.propertyName];
                            const processedValue = processPropertyValue(habit.widget, rawValue);

                            currHabits[habit.propertyName] = processedValue;

                            // Store raw multitext arrays
                            if (habit.widget === "multitext" && Array.isArray(rawValue)) {
                                multitextValues[habit.propertyName] = rawValue as string[];
                            }
                        }
                    }
                } catch (error) {
                    handleError(`Error processing file ${expectedPath}`, error);
                }
            }

            habitData.push({
                date: dateStr,
                dateIso: dateIso,
                filePath: expectedPath,
                exists: fileExists,
                habits: currHabits,
                multitextValues: Object.keys(multitextValues).length > 0 ? multitextValues : undefined,
            });

            current.add(1, "day");
        }
        // this.plugin.habitData = habitData; // Store in plugin for later use
        return habitData;
    }

    getAvailableProperties(): Array<{ name: string; type: string }> {
        try {
            // @ts-ignore - getAllPropertyInfos exists but is missing from API documentation
            const allProperties = this.app.metadataCache.getAllPropertyInfos();

            // Debug: log all properties to see what we're getting
            console.log("[Habit Tracker] All properties found:", allProperties);
            console.log("[Habit Tracker] Property entries:", Object.entries(allProperties));

            const filtered = Object.entries(allProperties)
                .filter(([_, info]: [string, any]) => {
                    console.log(`[Habit Tracker] Property ${_}: type="${info.widget}"`);
                    return (
                        info.widget === "checkbox" ||
                        info.widget === "number" ||
                        info.widget === "multitext" ||
                        info.widget === "text"
                    );
                })
                .map(([name, info]: [string, any]) => ({
                    id: name,
                    name: info.name,
                    type: info.widget,
                    occurrences: info.occurrences || 0,
                }));

            console.log("[Habit Tracker] Filtered properties:", filtered);
            return filtered;
        } catch (error) {
            handleError("Error getting available properties", error);
            return [];
        }
    }

    isRelevantDailyNote(file: TFile): boolean {
        return file.path.startsWith(this.settings.baseDirectory) && file.extension === "md";
    }

    /**
     * Collects every distinct value used for a frontmatter property across the
     * whole vault (from the metadata cache — no disk reads). Used to offer
     * selectable goal values that are guaranteed to actually occur.
     */
    getAvailablePropertyValues(propertyName: string): string[] {
        const values = new Set<string>();
        try {
            for (const file of this.app.vault.getMarkdownFiles()) {
                const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
                const raw = frontmatter?.[propertyName];
                if (Array.isArray(raw)) {
                    raw.forEach((v) => {
                        if (typeof v === "string") values.add(v);
                    });
                } else if (typeof raw === "string") {
                    values.add(raw);
                }
            }
        } catch (error) {
            handleError(`Error collecting values for property ${propertyName}`, error);
        }
        return Array.from(values).sort((a, b) => a.localeCompare(b));
    }
}
