import { z } from "zod";
import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { LAST_QURAN_PAGE } from "./domain";

const API_BASE = "https://api.alquran.cloud/v1";

const ayahSchema = z.object({
  number: z.number(),
  text: z.string(),
  numberInSurah: z.number(),
  juz: z.number(),
  surah: z.object({
    number: z.number(),
    name: z.string(),
    englishName: z.string(),
  }),
});

const pageResponseSchema = z.object({
  code: z.number(),
  status: z.string(),
  data: z.object({
    number: z.number(),
    ayahs: z.array(ayahSchema),
  }),
});

export type Ayah = z.infer<typeof ayahSchema>;

export interface QuranPage {
  page: number;
  juz: number;
  ayahs: Ayah[];
}

async function fetchQuranPage(page: number): Promise<QuranPage> {
  const res = await fetch(`${API_BASE}/page/${page}/quran-uthmani`);
  if (!res.ok) {
    throw new Error(`Gagal memuat halaman ${page} (HTTP ${res.status}).`);
  }
  const json = pageResponseSchema.parse(await res.json());
  const ayahs = json.data.ayahs;
  return {
    page,
    // Juz halaman diambil dari ayat pertama pada halaman tersebut.
    juz: ayahs[0]?.juz ?? 1,
    ayahs,
  };
}

function pageQueryOptions(page: number) {
  return {
    queryKey: ["quran-page", page] as const,
    queryFn: () => fetchQuranPage(page),
  };
}

export function useQuranPage(page: number) {
  return useQuery({
    ...pageQueryOptions(page),
    enabled: page >= 1 && page <= LAST_QURAN_PAGE,
  });
}

// Prefetch halaman berikutnya agar navigasi terasa instan.
export function usePrefetchQuranPage() {
  const queryClient = useQueryClient();
  return (page: number) => {
    if (page < 1 || page > LAST_QURAN_PAGE) return;
    queryClient.prefetchQuery(pageQueryOptions(page));
  };
}

export function prefetchQuranPage(client: QueryClient, page: number) {
  if (page < 1 || page > LAST_QURAN_PAGE) return;
  client.prefetchQuery(pageQueryOptions(page));
}
