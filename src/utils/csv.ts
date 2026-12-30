import Papa from "papaparse";

export function toCSV<T>(data: T[]): string {
  // Member names are chosen by strangers and may contain spreadsheet formulas.
  // The BOM makes Excel read the file as UTF-8.
  return "\uFEFF" + Papa.unparse(data, { escapeFormulae: true });
}

export function safeFilename(name: string): string {
  // eslint-disable-next-line no-control-regex
  return name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_");
}

export function downloadCSV<T>(data: T[], filename = "members") {
  const blob = new Blob([toCSV(data)], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const now = new Date();

  const timestamp =
    `${now.getFullYear()}-` +
    `${String(now.getMonth() + 1).padStart(2, "0")}-` +
    `${String(now.getDate()).padStart(2, "0")}_` +
    `${String(now.getHours()).padStart(2, "0")}-` +
    `${String(now.getMinutes()).padStart(2, "0")}-` +
    `${String(now.getSeconds()).padStart(2, "0")}`;

  const a = document.createElement("a");

  a.href = url;
  a.download = `${safeFilename(filename)}_${timestamp}.csv`;

  a.click();

  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
