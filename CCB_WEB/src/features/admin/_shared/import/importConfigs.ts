import type { ImportEntityKey, ImportResultColumn } from "./import.types";

export type EntityImportConfig = {
  entityKey: ImportEntityKey;
  i18nPrefix: string;
  templateFilename: string;
  resultColumns: ImportResultColumn[];
};

export const militaryUnitsImportConfig: EntityImportConfig = {
  entityKey: "military-units",
  i18nPrefix: "units.import",
  templateFilename: "mau-import-don-vi.xlsx",
  resultColumns: [
    { headerKey: "units.fields.name", cell: (row) => row.label },
    { headerKey: "units.fields.code", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const regionsImportConfig: EntityImportConfig = {
  entityKey: "regions",
  i18nPrefix: "regions.import",
  templateFilename: "mau-import-khu-vuc.xlsx",
  resultColumns: [
    { headerKey: "regions.fields.name", cell: (row) => row.label },
    { headerKey: "regions.fields.type", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const periodsImportConfig: EntityImportConfig = {
  entityKey: "historical-periods",
  i18nPrefix: "periods.import",
  templateFilename: "mau-import-giai-doan.xlsx",
  resultColumns: [
    { headerKey: "periods.fields.name", cell: (row) => row.label },
    { headerKey: "periods.fields.years", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const communityEventsImportConfig: EntityImportConfig = {
  entityKey: "community-events",
  i18nPrefix: "community_events.import",
  templateFilename: "mau-import-su-kien-cong-dong.xlsx",
  resultColumns: [
    { headerKey: "community_events.fields.title", cell: (row) => row.label },
    { headerKey: "community_events.fields.event_date", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const eventRegistrationsImportConfig: EntityImportConfig = {
  entityKey: "event-registrations",
  i18nPrefix: "event_registrations.import",
  templateFilename: "mau-import-dang-ky-su-kien.xlsx",
  resultColumns: [
    { headerKey: "event_registrations.fields.event", cell: (row) => row.label },
    { headerKey: "event_registrations.fields.veteran", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const historicalEventsImportConfig: EntityImportConfig = {
  entityKey: "historical-events",
  i18nPrefix: "historical_events.import",
  templateFilename: "mau-import-su-kien-lich-su.xlsx",
  resultColumns: [
    { headerKey: "historical_events.fields.title", cell: (row) => row.label },
    { headerKey: "historical_events.fields.years", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const historicalFiguresImportConfig: EntityImportConfig = {
  entityKey: "historical-figures",
  i18nPrefix: "historical_figures.import",
  templateFilename: "mau-import-nhan-vat-lich-su.xlsx",
  resultColumns: [
    { headerKey: "historical_figures.fields.name", cell: (row) => row.label },
    { headerKey: "historical_figures.fields.event", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};

export const articlesImportConfig: EntityImportConfig = {
  entityKey: "articles",
  i18nPrefix: "articles.import",
  templateFilename: "mau-import-bai-viet.xlsx",
  resultColumns: [
    { headerKey: "articles.fields.title", cell: (row) => row.label },
    { headerKey: "articles.fields.related", cell: (row) => row.secondaryLabel ?? "—" },
  ],
};
