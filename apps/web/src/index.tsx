import { type ChangeEvent, useState } from "react";
import { createRoot } from "react-dom/client";
import "./tailwind.css";
import "./css/app.scss";

const App = () => {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;

    // Libere l'ancienne URL avant d'en creer une nouvelle
    if (url) URL.revokeObjectURL(url);

    setFile(selected);
    setUrl(selected ? URL.createObjectURL(selected) : null);
  };

  return (
    <div className="o-zone c-upload">
      <div className="o-grid c-upload__grid">
        <div className="o-grid__row c-upload__row">
          <div className="o-col--half">
            <div className="c-upload__box">
              <input type="file" onChange={onChange} />

              {file && url && (
                <>
                  <p className="c-upload__info">
                    {file.name} ({Math.round(file.size / 1024)} Ko)
                  </p>
                  <a
                    className="mt-4 inline-block font-bold underline"
                    href={url}
                    download={file.name}
                  >
                    Telecharger
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
