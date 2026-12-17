/** Message from an API error response, or the given fallback. */
export const apiErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || fallback;
};
