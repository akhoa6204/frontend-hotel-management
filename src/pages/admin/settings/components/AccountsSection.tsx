import { Alert, Avatar, Box, Button, Chip, CircularProgress, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { Check, Remove } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import StaffEmployeeService from "@services/staff/employee.service";
import { StaffSettingService, type RoleAccess } from "@services/staff/setting.service";

const initials = (name: string) => name.trim().split(/\s+/).slice(-2).map((p) => p.charAt(0).toUpperCase()).join("");

const AccessMark = ({ access, label }: { access: RoleAccess; label: string }) => {
  if (access === "FULL") return <Check sx={{ fontSize: 18, color: "#246548" }} aria-label={label} />;
  if (access === "READ") return <Typography component="span" sx={{ fontSize: 12.5, color: "#9A6518", fontWeight: 600 }}>{label}</Typography>;
  return <Remove sx={{ fontSize: 16, color: "#98A2B3" }} aria-label={label} />;
};

const AccountsSection = () => {
  const { t } = useTranslation(["settings", "common"]);
  const employees = useQuery({ queryKey: ["settings", "accounts"], queryFn: () => StaffEmployeeService.getList({ page: 1, limit: 100 } as never) });
  const roles = useQuery({ queryKey: ["settings", "roles"], queryFn: StaffSettingService.roles });
  const people = employees.data?.data ?? [];

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ borderRadius: "12px", borderColor: "#E4E7EC", overflow: "hidden" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderBottom: "1px solid #E4E7EC" }}>
          <Typography sx={{ fontWeight: 700, color: "#163B47" }}>{t("accounts.title", { count: employees.data?.pagination?.total ?? people.length })}</Typography>
          <Button component={RouterLink} to="/manager/employees" size="small" variant="outlined">{t("accounts.manage")}</Button>
        </Stack>
        {employees.isLoading && <Box sx={{ p: 4, textAlign: "center" }}><CircularProgress size={24} /></Box>}
        {employees.isError && <Alert severity="error" sx={{ m: 2 }}>{t("loadFailed")}</Alert>}
        {people.length > 0 && (
          <TableContainer>
            <Table size="small" sx={{ "& td, & th": { borderColor: "#F2F4F7", py: 1 } }}>
              <TableHead>
                <TableRow sx={{ "& th": { color: "#667085", fontSize: 12.5, fontWeight: 600 } }}>
                  <TableCell>{t("accounts.person")}</TableCell>
                  <TableCell>{t("accounts.role")}</TableCell>
                  <TableCell>{t("accounts.login")}</TableCell>
                  <TableCell>{t("accounts.status")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {people.map((person) => (
                  <TableRow key={person.id} hover>
                    <TableCell>
                      <Stack direction="row" gap={1.25} alignItems="center">
                        <Avatar sx={{ width: 30, height: 30, fontSize: 12, bgcolor: "#EEF4F6", color: "#163B47" }}>{initials(person.fullName)}</Avatar>
                        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{person.fullName}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontSize: 13.5 }}>{t(`roles.${person.roleName}`, { ns: "common", defaultValue: person.roleName })}</TableCell>
                    <TableCell sx={{ fontSize: 13.5, color: "#475467" }}>{person.email}</TableCell>
                    <TableCell>
                      <Chip size="small" label={person.active ? t("accounts.active") : t("accounts.locked")} sx={{ bgcolor: person.active ? "#EAF6F0" : "#F2F4F7", color: person.active ? "#246548" : "#667085", fontWeight: 600, fontSize: 12 }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: "12px", borderColor: "#E4E7EC", overflow: "hidden" }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid #E4E7EC" }}>
          <Typography sx={{ fontWeight: 700, color: "#163B47" }}>{t("accounts.matrixTitle")}</Typography>
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("accounts.matrixSubtitle", { count: roles.data?.roles.length ?? 3 })}</Typography>
        </Box>
        {roles.isLoading && <Box sx={{ p: 4, textAlign: "center" }}><CircularProgress size={24} /></Box>}
        {roles.isError && <Alert severity="error" sx={{ m: 2 }}>{t("loadFailed")}</Alert>}
        {roles.data && (
          <TableContainer>
            <Table size="small" sx={{ "& td, & th": { borderColor: "#F2F4F7", py: 1 } }}>
              <TableHead>
                <TableRow sx={{ "& th": { color: "#667085", fontSize: 12.5, fontWeight: 600 } }}>
                  <TableCell>{t("accounts.capability")}</TableCell>
                  {roles.data.roles.map((role) => <TableCell key={role} align="center">{t(`roles.${role}`, { ns: "common" })}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {roles.data.capabilities.map((row) => (
                  <TableRow key={row.key} hover>
                    <TableCell sx={{ fontSize: 13.5 }}>{t(`accounts.capabilities.${row.key}`, { defaultValue: row.key })}</TableCell>
                    {roles.data.roles.map((role) => (
                      <TableCell key={role} align="center"><AccessMark access={row.access[role] ?? "NONE"} label={t(`accounts.access.${row.access[role] ?? "NONE"}`)} /></TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        <Typography sx={{ px: 2, py: 1.25, fontSize: 12.5, color: "#667085", borderTop: "1px solid #F2F4F7" }}>{t("accounts.note")}</Typography>
      </Paper>
    </Stack>
  );
};

export default AccountsSection;
