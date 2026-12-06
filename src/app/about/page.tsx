import Image from "next/image";
import { PageFrame } from "@/components/PageFrame";
import { bio, interests } from "@/lib/content";

export const metadata = { title: "About · Matthew DaSilva" };

export default function AboutPage() {
  return (
    <PageFrame href="/about">
      <div className="title-top">
        <div className="prose">
          {bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h2 className="label section-label">Also into</h2>
          <p>{interests.join(" · ")}</p>
        </div>
        <div className="title-photo taped">
          <div className="title-photo-image">
            <Image src="/photo.jpg" alt="Matthew, smiling, with a pigeon on one shoulder" width={600} height={750} sizes="210px" />
          </div>
          <p className="hand title-photo-note">the pigeon is a friend</p>
        </div>
      </div>
    </PageFrame>
  );
}
