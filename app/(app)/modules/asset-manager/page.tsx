"use client";

import { useEffect } from "react";
import { useModuleRead } from "@/hooks/useModuleRead";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "@/components/site/LocalLink";
import { Button, Panel, Spinner } from "@/components/bpm";
import { ModulePageHeader } from "@/components/site/ModulePageHeader";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { STR } from "./strings";

const domains = z.object({
  domainIds: z.array(z.string().regex(/^[a-zA-Z0-9_-]+$/)),
});

const DEFAULT_DOMAIN_ID = "it";

export default function AssetManagerPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const t = STR[locale];
  const { state, reload } = useModuleRead("/api/asset-manager/config", domains);
  const ids = state.status === "ready" ? state.data.domainIds : [];
  const target = ids.includes(DEFAULT_DOMAIN_ID) ? DEFAULT_DOMAIN_ID : ids[0];

  useEffect(() => {
    if (target) router.replace(`/modules/asset-manager/${target}`);
  }, [router, target]);

  if (state.status === "unavailable" || state.status === "forbidden") {
    return (
      <div className="doc-page">
        <ModulePageHeader modulesLabel={t.common.breadcrumbModules} title={t.common.moduleTitle} />
        <p role="alert" className="mb-3">
          {state.status === "forbidden" ? t.hub.forbidden : t.hub.unavailable}
        </p>
        <Button onClick={reload}>{t.hub.retry}</Button>
      </div>
    );
  }

  if (state.status === "loading" || target) {
    return (
      <div className="doc-page">
        <ModulePageHeader
          className="mb-6"
          modulesLabel={t.common.breadcrumbModules}
          breadcrumbCurrent={t.common.moduleTitle}
          title={t.common.moduleTitle}
          description={t.common.loading}
        />
        <div className="flex justify-center py-12">
          <Spinner size="medium" />
        </div>
      </div>
    );
  }

  if (state.status === "signIn") {
    return (
      <div className="doc-page">
        <ModulePageHeader
          className="mb-6"
          modulesLabel={t.common.breadcrumbModules}
          breadcrumbCurrent={t.common.moduleTitle}
          title={t.common.moduleTitle}
        />
        <Panel variant="info" title={t.hub.authRequiredTitle}>
          <p className="mb-3">{t.hub.authRequiredDescription}</p>
          <Link href="/login">
            <Button variant="primary">{t.hub.loginCta}</Button>
          </Link>
        </Panel>
        <nav className="doc-pagination mt-6">
          <Link href="/modules" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.backToModules}</Link>
        </nav>
      </div>
    );
  }

  return (
    <div className="doc-page">
      <ModulePageHeader
        className="mb-6"
        modulesLabel={t.common.breadcrumbModules}
        breadcrumbCurrent={t.common.moduleTitle}
        title={t.common.moduleTitle}
        description={t.hub.noConfigDescription}
      />
      <Panel variant="warning" title={t.hub.configRequiredTitle}>
        {t.hub.noDomainConfiguredPrefix}<code>lib/asset-manager/config/domain.*.json</code>.
      </Panel>
      <nav className="doc-pagination mt-6">
        <Link href="/modules" style={{ color: "var(--bpm-accent-cyan)" }}>{t.common.backToModules}</Link>
      </nav>
    </div>
  );
}
