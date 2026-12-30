export type FileResult = "done" | "cancelled" | "unavailable";

/** Browser preview: downloads the file. */
export async function saveTextFile(name: string, text: string): Promise<FileResult> {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return "done";
}

/** Browser preview: the browser's own file chooser. */
export function pickTextFile(): Promise<{ result: FileResult; text?: string }> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = async () => {
      const file = input.files?.[0];
      resolve(file ? { result: "done", text: await file.text() } : { result: "cancelled" });
    };
    input.oncancel = () => resolve({ result: "cancelled" });
    input.click();
  });
}
