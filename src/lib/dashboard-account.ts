/** Resolve existing profile fields only; missing flag never makes a known country empty. */
export function dashboardCountry(profile: {
  country_name?: string | null;
  country_flag?: string | null;
  nationality_name?: string | null;
  nationality_flag?: string | null;
  nationality_code?: string | null;
}) {
  const countryName = profile.country_name?.trim();
  const nationalityName = profile.nationality_name?.trim();
  const code = profile.nationality_code?.trim().toUpperCase();
  const codeFlag = code && /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...Array.from(code, letter => 127397 + letter.charCodeAt(0))) : '';
  if (countryName) return { name: countryName, flag: profile.country_flag?.trim() || '', known: true };
  if (nationalityName || code) return { name: nationalityName || code || '', flag: profile.nationality_flag?.trim() || codeFlag, known: true };
  const flag = profile.country_flag?.trim() || profile.nationality_flag?.trim() || '';
  return { name: '', flag, known: !!flag };
}