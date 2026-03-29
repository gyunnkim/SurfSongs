import { ChartTable } from '@/components/charts/ChartTable';
import { SUPPORTED_COUNTRIES } from '@/lib/constants';

export const revalidate = 3600;

export function generateStaticParams() {
  return SUPPORTED_COUNTRIES.map((country) => ({
    country: country.toLowerCase(),
  }));
}

async function getCountryCharts(country: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/charts/${country.toUpperCase()}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return null;
  return res.json();
}

export default async function CountryChartsPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const data = await getCountryCharts(country);

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        {country.toUpperCase()} 차트
      </h1>
      {data ? <ChartTable entries={data.charts} /> : <p>데이터를 불러올 수 없습니다.</p>}
    </main>
  );
}
