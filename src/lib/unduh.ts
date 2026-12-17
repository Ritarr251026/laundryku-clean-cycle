/** Unduh berkas yang dibuat di browser (mis. CSV laporan). */
export function unduhBlob(blob: Blob, namaBerkas: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaBerkas;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function keCsv(baris: (string | number)[][]): string {
  const sel = (v: string | number) => {
    const t = String(v);
    return /[",\n;]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  // BOM agar Excel membaca UTF-8 dengan benar
  return "\uFEFF" + baris.map((b) => b.map(sel).join(",")).join("\r\n");
}
