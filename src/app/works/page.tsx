import WorksBento from "@/components/works/works-bento";
import { WORKS } from "@/data/works";

export const metadata = {
  title: "Works | 윤정호",
  description: "Works by Yoon Jeong Ho",
};

export default function WorksPage() {
  return <WorksBento works={WORKS} />;
}
