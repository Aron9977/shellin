import { redirect } from "next/navigation";
import { SETTINGS_SECTIONS } from "./sections";

/** /settings는 첫 항목(계정)으로 보낸다 */
export default function SettingsIndex() {
  redirect(`/settings/${SETTINGS_SECTIONS[0].id}`);
}
