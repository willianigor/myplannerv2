import { PlannerExperience } from "@/components/planner/planner-experience";
import { PageHeader } from "@/components/ui/page-header";

export default function PlannerPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agenda"
        title="Agenda financeira do ciclo."
        description="Visao temporal dos proximos compromissos para antecipar pressao de caixa, recorrencias, faturas, parcelas e entradas previstas."
      />

      <PlannerExperience />
    </div>
  );
}
