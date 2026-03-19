import { PreferenceGroupCard } from "@/components/settings/preference-group-card";
import { PageHeader } from "@/components/ui/page-header";
import { getSettingsView } from "@/server/services/finance.service";

export default function SettingsPage() {
  const data = getSettingsView();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Configuracoes"
        title="Governanca do workspace."
        description="Preferencias estruturais, alertas e configuracoes que refinam a operacao financeira premium."
      />

      <section className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {data.groups.map((group) => (
          <PreferenceGroupCard key={group.id} group={group} />
        ))}
      </section>
    </div>
  );
}
