import { Box, Typography } from "@mui/material";

interface Props {
  label: string;
  content: string;
  tone?: "admin" | "guest";
}

/** The hotel's answer shown under a guest review. */
const HotelReply = ({ label, content, tone = "guest" }: Props) => (
  <Box
    sx={{
      mt: 1.25,
      pl: 1.5,
      py: 0.75,
      borderLeft: `3px solid ${tone === "admin" ? "#1D6FC2" : "#C98520"}`,
      bgcolor: tone === "admin" ? "#F5F9FF" : "rgba(201,133,32,0.06)",
      borderRadius: "0 8px 8px 0",
    }}
  >
    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#475467", mb: 0.25 }}>
      {label}
    </Typography>
    <Typography sx={{ fontSize: 13.5, lineHeight: 1.55, color: "#344054", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
      {content}
    </Typography>
  </Box>
);

export default HotelReply;
