// The random attempt ID binds the callback to its HttpOnly cookie, even across tabs.
export async function preparePromo(code: string): Promise<string | false> {
  if (!code) return "";
  const response = await fetch("/api/auth/promo", {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({code}),
  });
  if (response.status === 422) return false;
  if (!response.ok) throw new Error("Promotion check unavailable");
  return (await response.json()).attempt;
}
