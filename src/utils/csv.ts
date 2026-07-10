import Papa from "papaparse";

export function downloadCSV<T>(data: T[], filename = "members") {
  const csv = Papa.unparse(data);

  const blob = new Blob([csv], {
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
  a.download = `${filename}_${timestamp}.csv`;

  a.click();

  URL.revokeObjectURL(url);
}
