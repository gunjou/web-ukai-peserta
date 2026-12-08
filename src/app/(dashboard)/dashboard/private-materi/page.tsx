import MateriBrowser from "@/components/materi/materi-browser";
import MentorNote from "@/components/materi/mentor-note";

export default function PrivateMateriPage() {
  return (
    <MateriBrowser
      type="document"
      source="private"
      title="Materi Private"
      badge="PRO"
      description={<MentorNote label="Materi eksklusif" />}
    />
  );
}
