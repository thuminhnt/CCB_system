import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import type { Region } from "@/features/admin/regions/region.types";
import { RegionsFormFields } from "@/features/admin/regions/RegionsFormFields";
import { useRegionsPage } from "@/features/admin/regions/useRegionsPage";

export function RegionsPage() {
  const page = useRegionsPage();

  const renderForm = (idPrefix: string) => (
    <RegionsFormFields
      idPrefix={idPrefix}
      t={page.t}
      form={page.crud.form}
      fieldErrors={page.crud.fieldErrors}
      patchForm={page.crud.patchForm}
      parentOptions={page.parentOptions}
      typeLabel={page.typeLabel}
    />
  );

  return (
    <AdminListPageShell
      title={page.t("regions.page_title")}
      description={page.t("regions.page_description")}
      onCreate={page.crud.openCreate}
      createLabel={page.t("regions.create_button")}
      searchPlaceholder={page.t("regions.search_placeholder")}
      list={page.list}
      columns={page.columns}
      emptyTitle={page.t("regions.empty_title")}
      emptyDescription={page.t("regions.empty_description")}
    >
      <AdminCrudDialogs<Region>
        crud={page.crud}
        createTitle={page.t("regions.create_title")}
        editTitle={page.t("regions.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-region", edit: "edit-region" }}
        deleteDescription={(region) =>
          page.t("regions.delete_description", { name: region.name })
        }
      />
    </AdminListPageShell>
  );
}
