import { Suspense } from "react";
import { ReaderView } from "./reader-view";

export default function ReaderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-sm text-zinc-500">Memuat...</p>
        </div>
      }
    >
      <ReaderView />
    </Suspense>
  );
}
