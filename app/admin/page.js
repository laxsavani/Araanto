import "./admin.css";
import { getContent, getDefaults } from "../../lib/store";
import AdminGate from "../../components/AdminGate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Araanto Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  return (
    <div className="adm">
      <AdminGate initial={await getContent()} defaults={getDefaults()} />
    </div>
  );
}
