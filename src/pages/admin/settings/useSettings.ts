import useSnackbar from "@hooks/useSnackbar";
import { StaffSettingService } from "@services/staff/setting.service";
import type { SettingGroup, SettingsResponse } from "@constant/response/SettingsResponse";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

export const SETTINGS_QUERY_KEY = ["staff", "settings"] as const;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error !== "object" || error === null) return fallback;
  const candidate = error as { message?: string; response?: { data?: { message?: string } } };
  return candidate.response?.data?.message || candidate.message || fallback;
};

/** Loads all settings once, keeps an editable draft per group and saves one group at a time. */
const useSettings = (group: SettingGroup) => {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [draft, setDraft] = useState<SettingsResponse | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: StaffSettingService.getAll,
  });

  useEffect(() => {
    if (data) setDraft(structuredClone(data));
  }, [data]);

  const dirty = useMemo(
    () => Boolean(data && draft && JSON.stringify(data[group]) !== JSON.stringify(draft[group])),
    [data, draft, group],
  );

  const mSave = useMutation({
    mutationFn: () => StaffSettingService.update(group, draft![group]),
    onSuccess: (saved) => {
      queryClient.setQueryData<SettingsResponse>(SETTINGS_QUERY_KEY, (current) =>
        current ? { ...current, [group]: saved } : current,
      );
      showSuccess(t("saved"));
    },
    onError: (error) => showError(getErrorMessage(error, t("saveFailed"))),
  });

  /** Replace the draft of one group with a new value. */
  const change = <G extends SettingGroup>(target: G, value: SettingsResponse[G]) =>
    setDraft((current) => (current ? { ...current, [target]: value } : current));

  const reset = () => {
    if (data && draft) setDraft({ ...draft, [group]: structuredClone(data[group]) });
  };

  return {
    draft,
    loading: isLoading,
    error: isError,
    refetch,
    dirty,
    saving: mSave.isPending,
    save: () => mSave.mutate(),
    reset,
    change,
    alert,
    closeSnackbar,
  };
};

export default useSettings;
