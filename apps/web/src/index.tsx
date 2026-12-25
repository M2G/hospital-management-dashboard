import { type ChangeEvent, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./tailwind.css";
import "./css/app.scss";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Job = { job_id: number; filename: string };
type JobStatus = "PENDING" | "PROCESSING" | "DONE" | "FAILED";

const isFinal = (status: JobStatus | null) =>
  status === "DONE" || status === "FAILED";

const App = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Interroge le backend toutes les 2 s jusqu'a DONE ou FAILED
  useEffect(() => {
    if (!job || isFinal(status)) return;

    const timer = setInterval(async () => {
      try {
        const response = await fetch(`/api/jobs/${job.job_id}`);
        if (!response.ok) return;
        const data = await response.json();
        setStatus(data.status as JobStatus);
      } catch {
        // on reessaie au prochain tick
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [job, status]);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setJob(null);
    setStatus(null);
    setError(null);
  };

  const onUpload = async () => {
    if (!file) return;

    setUploading(true);
    setJob(null);
    setStatus(null);
    setError(null);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/jobs", { method: "POST", body });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? `Erreur ${response.status}`);
        return;
      }

      setJob(data as Job);
      setStatus("PENDING");
    } catch {
      setError("Serveur injoignable");
    } finally {
      setUploading(false);
    }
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
                  Choisis un fichier MP4 a envoyer au video-orchestrator.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input type="file" accept=".mp4" onChange={onChange} />
                {file && (
                  <p className="c-upload__info">
                    {file.name} ({Math.round(file.size / 1024)} Ko)
                  </p>
                )}
                {job && (
                  <p className="c-upload__info">
                    Job #{job.job_id} cree ({job.filename}) : {status}
                  </p>
                )}
                {error && (
                  <p className="c-upload__info text-destructive">{error}</p>
                )}
              </CardContent>
              <CardFooter>
                <Button onClick={onUpload} disabled={!file || uploading}>
                  {uploading ? "Envoi..." : "Envoyer"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
