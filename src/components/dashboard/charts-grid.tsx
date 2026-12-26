"use client";

import { useId, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { formatDateShort } from "@/lib/utils";

export interface ChartSeries {
  title: string;
  description: string;
  data: number[];
}

interface ChartsGridProps {
  primary: ChartSeries;
  secondary: ChartSeries;
}

function seriesSummary(data: number[]) {
  let total = 0;
  let peak = 0;
  let peakIndex = -1;
  data.forEach((value, index) => {
    total += value;
    if (value > peak) {
      peak = value;
      peakIndex = index;
    }
  });
  return { total, peak, peakIndex };
}

function dayLabels(length: number): Date[] {
  const today = new Date();
  return Array.from({ length }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (length - 1 - index));
    return date;
  });
}

function LineChart({ data }: { data: number[] }) {
  const gradientId = useId();
  const width = 480;
  const height = 140;
  const padding = 12;
  const max = Math.max(...data, 1);
  const points = data.map((value, index) => ({
    x:
      data.length > 1
        ? padding + (index / (data.length - 1)) * (width - padding * 2)
        : width / 2,
    y: height - padding - (value / max) * (height - padding * 2)
  }));

  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(" ");
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const area =
    firstPoint && lastPoint
      ? `${line} L ${lastPoint.x},${height - padding} L ${firstPoint.x},${height - padding} Z`
      : "";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-36 w-full"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" className="text-zellige dark:text-zellige-light" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" className="text-zellige dark:text-zellige-light" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((ratio) => (
        <line
          key={ratio}
          x1={padding}
          x2={width - padding}
          y1={height - padding - ratio * (height - padding * 2)}
          y2={height - padding - ratio * (height - padding * 2)}
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      ))}
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-zellige dark:text-zellige-light"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function BarChart({ data }: { data: number[] }) {
  const width = 480;
  const height = 140;
  const padding = 12;
  const max = Math.max(...data, 1);
  const slot = (width - padding * 2) / Math.max(data.length, 1);
  const barWidth = Math.max(slot - 4, 2);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-36 w-full"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {[0.25, 0.5, 0.75].map((ratio) => (
        <line
          key={ratio}
          x1={padding}
          x2={width - padding}
          y1={height - padding - ratio * (height - padding * 2)}
          y2={height - padding - ratio * (height - padding * 2)}
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      ))}
      {data.map((value, index) => {
        const barHeight = (value / max) * (height - padding * 2);
        return (
          <rect
            key={index}
            x={padding + index * slot + 2}
            y={height - padding - barHeight}
            width={barWidth}
            height={Math.max(barHeight, value > 0 ? 2 : 0)}
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.9"
            className="text-terra dark:text-[#E58A5F]"
          />
        );
      })}
    </svg>
  );
}

function ChartCard({
  series,
  variant
}: {
  series: ChartSeries;
  variant: "line" | "bar";
}) {
  const { locale, t } = useLocale();
  const [showData, setShowData] = useState(false);
  const summary = seriesSummary(series.data);
  const dates = dayLabels(series.data.length);
  const peakDate = summary.peakIndex >= 0 ? dates[summary.peakIndex] : undefined;

  return (
    <figure className="border-t-2 border-fg/80 pt-4">
      <figcaption>
        <h3 className="font-display text-[1.375rem] font-semibold leading-snug text-fg">
          {series.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{series.description}</p>
      </figcaption>

      <div className="mt-5 text-muted">
        {variant === "line" ? (
          <LineChart data={series.data} />
        ) : (
          <BarChart data={series.data} />
        )}
      </div>

      <p className="tabular mt-2 text-xs text-muted">
        {t("Total over 30 days", "Total sur 30 jours", "المجموع خلال 30 يومًا", "Total en 30 días")} :{" "}
        <bdi dir="ltr" className="font-semibold text-fg">
          {summary.total}
        </bdi>
        {summary.peak > 0 && peakDate ? (
          <>
            {" · "}
            {t("Peak", "Pic", "الذروة", "Pico")} : <bdi dir="ltr">{summary.peak}</bdi> (
            {formatDateShort(peakDate, locale)})
          </>
        ) : null}
      </p>

      <button
        type="button"
        onClick={() => setShowData((value) => !value)}
        aria-expanded={showData}
        aria-controls={`data-${variant}`}
        className="mt-3 inline-flex min-h-11 items-center text-xs font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light"
      >
        {showData
          ? t("Hide data", "Masquer les données", "إخفاء البيانات", "Ocultar datos")
          : t("Show data", "Afficher les données", "عرض البيانات", "Mostrar datos")}
      </button>

      {showData ? (
        <div
          id={`data-${variant}`}
          className="mt-2 max-h-56 overflow-y-auto rounded-sm border border-line"
        >
          <table className="w-full text-xs">
            <caption className="sr-only">
              {series.title} — {t("data per day", "données par jour", "البيانات حسب اليوم", "datos por día")}
            </caption>
            <thead className="sticky top-0 bg-subtle">
              <tr>
                <th scope="col" className="px-3 py-2 text-start font-semibold text-muted">
                  {t("Date", "Date", "التاريخ", "Fecha")}
                </th>
                <th scope="col" className="px-3 py-2 text-end font-semibold text-muted">
                  {t("Count", "Nombre", "العدد", "Cantidad")}
                </th>
              </tr>
            </thead>
            <tbody>
              {series.data.map((value, index) => {
                const day = dates[index];
                return (
                  <tr key={index} className="border-t border-line">
                    <td className="px-3 py-1.5 text-fg">
                      {day ? formatDateShort(day, locale) : "—"}
                    </td>
                    <td className="tabular px-3 py-1.5 text-end text-fg">
                      <bdi dir="ltr">{value}</bdi>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </figure>
  );
}

export function ChartsGrid({ primary, secondary }: ChartsGridProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      <ChartCard series={primary} variant="line" />
      <ChartCard series={secondary} variant="bar" />
    </div>
  );
}
