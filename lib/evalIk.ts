/**
 * Port of RenstraController::eval_ik() / RencaksiController::eval_ik().
 * Derives the topic label from a master_ik code (TJ-SS-PG-KG-SK-IK).
 * Returns null for the sentinel code "00-00-00-00-00-00" (Rencaksi behaviour).
 */
export function topicFromMasterIk(masterIk: string): string | null {
  if (masterIk === "00-00-00-00-00-00") return null;
  const [, ssId, pgId, kgId, skId] = masterIk.split("-");
  if (skId !== "00") return "Sub Kegiatan";
  if (kgId !== "00") return "Kegiatan";
  if (pgId !== "00") return "Program";
  if (ssId !== "00") return "Sasaran";
  return "Tujuan";
}

export const SENTINEL_MASTER_IK = "00-00-00-00-00-00";
