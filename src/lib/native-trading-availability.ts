/** Fail closed until the native shell reports a supported platform and build. */
export async function canOpenNativeTrading(
  native: boolean,
  getInfo: () => Promise<{ platform: string; build: string }>,
): Promise<boolean> {
  if (!native) return false;
  try {
    const { platform, build } = await getInfo();
    const minimum = platform === "ios" ? 4 : platform === "android" ? 3 : null;
    if (minimum === null || !/^\d+$/.test(build)) return false;
    const buildNumber = Number(build);
    return Number.isSafeInteger(buildNumber) && buildNumber >= minimum;
  } catch {
    return false;
  }
}