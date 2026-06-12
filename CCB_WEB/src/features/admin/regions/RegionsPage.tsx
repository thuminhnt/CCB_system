import { useState } from "react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  regionsImportConfig,
} from "@/features/admin/_shared/import";
import { RegionsFormFields } from "@/features/admin/regions/RegionsFormFields";
import { useRegionsPage } from "@/features/admin/regions/useRegionsPage";
import type { Region } from "@/features/admin/regions/region.types";

export function RegionsPage() {
  const page = useRegionsPage();
  const [importOpen, setImportOpen] = useState(false);

  return (
    <>
      <AdminListPageShell
        title={page.t("regions.page_title")}
        description={page.t("regions.page_description")}
        onCreate={page.crud.openCreate}
        createLabel={page.t("regions.create_button")}
        headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
        searchPlaceholder={page.t("regions.search_placeholder")}
        filterOptions={page.typeFilterOptions}
        statusFilterLabel={page.t("regions.filter_type")}
        list={page.list}
        columns={page.columns}
        emptyTitle={page.t("regions.empty_title")}
        emptyDescription={page.t("regions.empty_description")}
      >
        <AdminCrudDialogs<Region>
          crud={page.crud}
          createTitle={page.t("regions.create_title")}
          editTitle={page.t("regions.edit_title")}
          renderForm={(idPrefix) => (
            <RegionsFormFields
              idPrefix={idPrefix}
              t={page.t}
              form={page.crud.form}
              fieldErrors={page.crud.fieldErrors}
              patchForm={page.crud.patchForm}
              parentOptions={page.parentOptions}
              typeLabel={page.typeLabel}
            />
          )}
          formIdPrefix={{ create: "create-region", edit: "edit-region" }}
          deleteDescription={(region) =>
            page.t("regions.delete_description", { name: region.name })
          }
        />
      </AdminListPageShell>
      <AdminImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={page.list.refresh}
        {...regionsImportConfig}
      />
    </>
  );
}
