import { useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

function App() {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resultName, setResultName] = useState("");

  const canSubmit = useMemo(() => Boolean(file) && !isProcessing, [file, isProcessing]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
    setResultName("");
    setErrorMessage("");
  };

  const processExcel = async (event) => {
    event.preventDefault();
    if (!file) {
      setErrorMessage("Please choose an Excel file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsProcessing(true);
    setErrorMessage("");
    setResultName("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/process`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.detail || "Could not process this file.");
      }

      const blob = await response.blob();
      const outputName = createOutputFileName(file.name);
      triggerDownload(blob, outputName);
      setResultName(outputName);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="page">
      <div className="glow glow-left" aria-hidden="true" />
      <div className="glow glow-right" aria-hidden="true" />

      <section className="card">
        <p className="eyebrow">Excel ID Verification</p>
        <h1>Name Match Engine</h1>
        <p className="lead">
          Upload a sheet where Column A is the person name and Column B contains the ID image
          (embedded image, URL, or file path). Download the result with Column C as Match Status.
        </p>

        <form onSubmit={processExcel} className="upload-form">
          <label className="file-input">
            <span>Select Excel File</span>
            <input
              type="file"
              accept=".xlsx,.xlsm,.xltx,.xltm"
              onChange={handleFileChange}
              disabled={isProcessing}
            />
          </label>

          {file && <p className="meta">Selected: {file.name}</p>}

          <button type="submit" disabled={!canSubmit}>
            {isProcessing ? "Processing..." : "Process & Download"}
          </button>
        </form>

        {errorMessage && <p className="status error">{errorMessage}</p>}
        {resultName && <p className="status success">Downloaded: {resultName}</p>}
      </section>
    </main>
  );
}

function createOutputFileName(name) {
  const index = name.lastIndexOf(".");
  if (index <= 0) {
    return `${name}_matched.xlsx`;
  }
  return `${name.slice(0, index)}_matched.xlsx`;
}

function triggerDownload(blob, fileName) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export default App;

