import MateriBrowser from "@/components/materi/materi-browser";
import MentorNote from "@/components/materi/mentor-note";

export default function PrivateVideoPage() {
  return (
    <MateriBrowser
      type="video"
      source="private"
      title="Video Private"
      badge="PRO"
      description={<MentorNote label="Video eksklusif" />}
    />
  );
}
