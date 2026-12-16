import { redirect } from "next/navigation";

export default function CafesPage() {
  redirect("/places?kind=cafe");
}
