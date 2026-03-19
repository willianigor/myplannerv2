import { RecurrencesExperience } from "@/components/recurrences/recurrences-experience";
import { PageHeader } from "@/components/ui/page-header";

export default function RecurrencesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Compromissos"
        title="Centro de compromissos recorrentes."
        description="Cadastre o compromisso-base, acompanhe cada ocorrencia do ciclo e mantenha a relacao entre quitacao, lembretes e saldo projetado sempre clara."
      />

      <RecurrencesExperience />
    </div>
  );
}
