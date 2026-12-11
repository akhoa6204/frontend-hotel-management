import GlobalSnackbar from "@components/GlobalSnackbar";
import { Box, Button, Skeleton, Stack } from "@mui/material";
import { PageTitle, SegmentedControl, StateNotice } from "@components/client-ui";
import ChangePasswordTab from "./components/change-password";
import InfoTab from "./components/info";
import useAccountProfilePage, { type ActiveTab } from "./useAccountProfilePage";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../clientTheme";

const ProfileLoading = () => {
  const { t } = useTranslation("client");
  return <Box aria-label={t("profile.aria.loading")} sx={{ maxWidth: 720 }}>
    <Skeleton width={132} height={18} />
    <Skeleton width="55%" height={54} sx={{ mt: 0.5 }} />
    <Skeleton width="80%" height={28} />
    <Skeleton width="100%" height={48} sx={{ mt: 3 }} />
    <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${glaze.line}` }}>
      <Skeleton width={180} height={32} />
      <Stack spacing={2.25} sx={{ mt: 2.5 }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Box key={index}>
            <Skeleton width={96} height={18} />
            <Skeleton width={index === 0 ? "48%" : "64%"} height={26} />
          </Box>
        ))}
      </Stack>
    </Box>
  </Box>;
};

const AccountProfilePage = () => {
  const { t } = useTranslation("client");
  const {
    activeTab,
    onChangeTab,
    form,
    onChange,
    onSubmitInfo,
    onSubmitPassword,
    errors,
    editing,
    startEditing,
    cancelEditing,
    loading,
    loadError,
    retry,
    savingInfo,
    savingPassword,
    alert,
    closeSnackbar,
  } = useAccountProfilePage();

  if (loading) return <ProfileLoading />;

  if (loadError) {
    return (
      <StateNotice
        tone="error"
        title={t("profile.states.loadErrorTitle")}
        description={t("profile.states.loadErrorDescription")}
        action={<Button variant="outlined" onClick={() => retry()}>{t("profile.actions.retry")}</Button>}
      />
    );
  }

  return (
    <Box sx={{ width: 1, pb: { xs: 4, md: 7 } }}>
      <PageTitle
        eyebrow={t("profile.hero.eyebrow")}
        title={t("profile.hero.title")}
        description={t("profile.hero.description")}
        sx={{ mb: { xs: 3, md: 4 } }}
      />

      <SegmentedControl
        ariaLabel={t("profile.aria.content")}
        value={activeTab}
        onChange={(value: ActiveTab) => onChangeTab(value)}
        options={[
          { value: "info", label: t("profile.tabs.information") },
          { value: "security", label: t("profile.tabs.security") },
        ]}
        sx={{ mb: { xs: 3, md: 4 }, width: { xs: "100%", sm: "auto" } }}
      />

      <Box sx={{ maxWidth: 760, p: { xs: 2.5, sm: 3.5 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card }}>
        {activeTab === "info" ? (
          <InfoTab
            form={form}
            errors={errors}
            editing={editing}
            saving={savingInfo}
            onChange={onChange}
            onSubmit={onSubmitInfo}
            onEdit={startEditing}
            onCancel={cancelEditing}
          />
        ) : (
          <ChangePasswordTab
            form={form}
            errors={errors}
            saving={savingPassword}
            onChangeField={onChange}
            onSubmit={onSubmitPassword}
          />
        )}
      </Box>

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default AccountProfilePage;
