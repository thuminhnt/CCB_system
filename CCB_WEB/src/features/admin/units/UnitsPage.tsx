import { useState } from "react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  militaryUnitsImportConfig,
} from "@/features/admin/_shared/import";
import { UnitsFormFields } from "@/features/admin/units/UnitsFormFields";
import { useUnitsPage } from "@/features/admin/units/useUnitsPage";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";

export function UnitsPage() {
  const page = useUnitsPage();
  const [importOpen, setImportOpen] = useState(false);

  return (
    <>
      <AdminListPageShell
        title={page.t("units.page_title")}
        description={page.t("units.page_description")}
        onCreate={page.crud.openCreate}
        createLabel={page.t("units.create_button")}
        headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
        searchPlaceholder={page.t("units.search_placeholder")}
        list={page.list}
        columns={page.columns}
        emptyTitle={page.t("units.empty_title")}
        emptyDescription={page.t("units.empty_description")}
      >
        <AdminCrudDialogs<MilitaryUnit>
          crud={page.crud}
          createTitle={page.t("units.create_title")}
          editTitle={page.t("units.edit_title")}
          renderForm={(idPrefix) => (
            <UnitsFormFields
              idPrefix={idPrefix}
              t={page.t}
              form={page.crud.form}
              fieldErrors={page.crud.fieldErrors}
              patchForm={page.crud.patchForm}
              provinceOptions={page.provinceOptions}
            />
          )}
          formIdPrefix={{ create: "create-unit", edit: "edit-unit" }}
          deleteDescription={(unit) =>
            page.t("units.delete_description", { name: unit.name })
          }
        />
      </AdminListPageShell>
      <AdminImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={page.list.refresh}
        {...militaryUnitsImportConfig}
      />
    </>
  );
}
