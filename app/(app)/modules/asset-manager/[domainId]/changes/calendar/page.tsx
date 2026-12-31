"use client";

import { useState, useEffect } from "react";
import { readResponse } from "../../../lib/read-response";
import Link from "@/components/site/LocalLink";
import { useParams } from "next/navigation";
import { Button, Card, Panel, Spinner } from "@/components/bpm";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR, dateLocale } from "../../../strings";

type ChangeRequest = {
  id: string;
  reference: string;
  title: string;
  status: string;
  type: string;
  riskLevel: string;
  plannedStart: string | null;
  plannedEnd: string | null;
};

export default function AssetManagerChangesCalendarPage() {
  const { locale } = useI18n();
  const t = STR[locale];
  const tch = t.changes;
  const params = useParams();
  const domainId = typeof params?.domainId === "string" ? params.domainId : "";
  const [changes, setChanges] = useState<ChangeRequest[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const monthKey = `${viewDate.year}-${String(viewDate.month + 1).padStart(2, "0")}`;
  useEffect(() => {
    if (!domainId) return;
    let active = true;
    setError("");
    setLoading(true);
    fetch(`/api/asset-manager/changes?domainId=${encodeURIComponent(domainId)}&month=${monthKey}`, { credentials: "include" })
      .then(readResponse)
      .then(data => { if (active) setChanges(data); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [domainId, monthKey]);

  const firstDay = new Date(viewDate.year, viewDate.month, 1);
  const lastDay = new Date(viewDate.year, viewDate.month + 1, 0);
  const startPad = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const daysInMonth = lastDay.getDate();
  const totalCells = Math.ceil((startPad + daysInMonth) / 7) * 7;

  const changesByDay: Record<string, ChangeRequest[]> = {};
  const monthPrefix = monthKey + "-";
  for (let day = 1; day <= daysInMonth; day++) {
    const key = monthPrefix + String(day).padStart(2, "0");
    changesByDay[key] = changes.filter(change => {
      const start = change.plannedStart?.slice(0, 10);
      const end = change.plannedEnd?.slice(0, 10) ?? start;
      return start && start <= key && key <= end;
    });
  }

  const prevMonth = () => {
    setViewDate((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: v.month - 1 }));
  };
  const nextMonth = () => {
    setViewDate((v) => (v.month === 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: v.month + 1 }));
  };
  const monthLabel = new Date(viewDate.year, viewDate.month).toLocaleDateString(dateLocale(locale), { month: "long", year: "numeric" });

  // Noms de jours (lun..dim) générés via Intl pour la locale active.
  // 2023-01-02 est un lundi ; on génère 7 jours consécutifs.
  const weekdayNames = Array.from({ length: 7 }, (_, i) =>
    new Date(2023, 0, 2 + i).toLocaleDateString(dateLocale(locale), { weekday: "short" })
  );

  if (!domainId) {
    return (
      <div className="doc-page">
        <Panel variant="warning" title={tch.domainRequired} />
      </div>
    );
  }

  return (
    <div className="doc-page">
      <div className="doc-page-header mb-6">
        <nav className="doc-breadcrumb">
          <Link href="/modules" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.breadcrumbModules}</Link> →{" "}
          <Link href="/modules/asset-manager" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.moduleTitle}</Link> →{" "}
          <Link href={`/modules/asset-manager/${domainId}`} style={{ color: "var(--bpm-accent-cyan)" }}>{tch.breadcrumbDashboard}</Link> →{" "}
          <Link href={`/modules/asset-manager/${domainId}/changes`} style={{ color: "var(--bpm-accent-cyan)" }}>{tch.breadcrumbChanges}</Link> → {tch.breadcrumbCalendar}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold" style={{ color: "var(--bpm-text-primary)" }}>
            {tch.calendarTitle}
          </h1>
          <div className="flex items-center gap-2">
            <Button size="small" variant="outline" onClick={prevMonth}>
              ←
            </Button>
            <span className="capitalize font-medium min-w-[180px] text-center" style={{ color: "var(--bpm-text-primary)" }}>
              {monthLabel}
            </span>
            <Button size="small" variant="outline" onClick={nextMonth}>
              →
            </Button>
          </div>
        </div>
        <p className="doc-description mt-1" style={{ color: "var(--bpm-text-secondary)" }}>
          {tch.calendarSubtitle}
        </p>
      </div>

      {error ? <Panel variant="warning" title={tch.calendarTitle}>{error}</Panel> : loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="medium" />
        </div>
      ) : (
        <Card variant="outlined" title={tch.monthlyView}>
          <div className="grid grid-cols-7 gap-px rounded-lg overflow-hidden calendar-month-grid" style={{ background: "var(--bpm-border)" }}>
            {weekdayNames.map((day) => (
              <div
                key={day}
                className="p-2 text-center text-xs font-medium"
                style={{ background: "var(--bpm-sidebar-bg)", color: "var(--bpm-text-secondary)" }}
              >
                {day}
              </div>
            ))}
            {Array.from({ length: totalCells }, (_, i) => {
              const dayNum = i - startPad + 1;
              const isCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;
              const key = isCurrentMonth
                ? `${viewDate.year}-${String(viewDate.month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`
                : "";
              const dayChanges = key ? changesByDay[key] ?? [] : [];
              return (
                <div
                  key={i}
                  className="min-h-[80px] flex flex-col calendar-month-cell"
                  style={{
                    background: isCurrentMonth ? "var(--bpm-bg-primary)" : "var(--bpm-sidebar-bg)",
                    color: isCurrentMonth ? "var(--bpm-text-primary)" : "var(--bpm-text-secondary)",
                  }}
                >
                  <span className="calendar-month-day-num text-xs font-medium">{isCurrentMonth ? dayNum : ""}</span>
                  <div className="flex-1 space-y-0.5 overflow-auto">
                    {dayChanges.map((c) => (
                      <Link
                        key={c.id}
                        href={`/modules/asset-manager/${domainId}/changes/${c.id}`}
                        className="block text-xs truncate rounded px-1 py-0.5 hover:underline"
                        style={{ background: "var(--bpm-accent)", color: "var(--bpm-accent-contrast)" }}
                        title={`${c.reference} — ${c.title}`}
                      >
                        {c.reference}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <nav className="doc-pagination mt-8 flex flex-wrap gap-4">
        <Link href={`/modules/asset-manager/${domainId}/changes`} style={{ color: "var(--bpm-accent-cyan)" }}>
          {tch.backToChangesList}
        </Link>
        <Link href={`/modules/asset-manager/${domainId}`} style={{ color: "var(--bpm-accent-cyan)" }}>
          {tch.breadcrumbDashboard}
        </Link>
      </nav>
    </div>
  );
}
