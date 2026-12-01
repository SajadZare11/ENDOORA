import TeacherDirectory from "./TeacherDirectory";
import { buildMetadata, publicPages } from "@/lib/public-site";

const copy = publicPages.teachers.fa;
export const metadata = buildMetadata("fa", "/teachers", copy.title, copy.summary);
export default TeacherDirectory;
