export type CsvColumn<T> = { label: string; value: (row: T) => unknown };

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]) {
  const cell = (value: unknown) => {
    let text = String(value ?? '');
    // Spreadsheets run cells that start like a formula, so such text is marked as plain text.
    if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [columns.map((column) => cell(column.label)), ...rows.map((row) => columns.map((column) => cell(column.value(row))))]
    .map((line) => line.join(',')).join('\r\n');
}

export function downloadCsv(name: string, content: string) {
  // The mark at the start makes Excel read names in Indian scripts correctly.
  const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${name.replace(/[^a-z0-9]+/gi, '_')}.csv` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
