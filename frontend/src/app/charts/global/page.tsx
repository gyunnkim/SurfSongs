import { ChartTable } from '@/components/charts/ChartTable';

export const revalidate = 3600;

async function getGlobalCharts() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/charts/global`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function GlobalChartsPage() {
  const data = await getGlobalCharts();

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">글로벌 차트</h1>
      {data ? <ChartTable entries={data.charts} /> : <p>데이터를 불러올 수 없습니다.</p>}
    </main>
  );
}
