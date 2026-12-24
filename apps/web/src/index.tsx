import { type ChangeEvent, useState } from "react";
import { createRoot } from "react-dom/client";
import "./tailwind.css";
import "./css/app.scss";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
            <Card>
              <CardHeader>
                <CardTitle>Upload</CardTitle>
                <CardDescription>
                  Choisis un fichier, tu pourras le retelecharger.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input type="file" onChange={onChange} />
                {file && (
                  <p className="c-upload__info">
                    {file.name} ({Math.round(file.size / 1024)} Ko)
                  </p>
                )}
              </CardContent>
              {file && url && (
                <CardFooter>
                  <a className={buttonVariants()} href={url} download={file.name}>
                    Telecharger
                  </a>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
