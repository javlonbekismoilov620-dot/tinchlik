import { ReflectionReader } from "@/components/reflections/ReflectionReader";
import { PageIntro } from "@/components/ui/PageIntro";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Ko‘ngilga taskin",
  description:
    "Umid, sabr, shukr, o‘zini anglash, yolg‘izlik va yangi boshlanish haqida sokin fikrlar. Shoshilmasdan o‘qing va ko‘ngilga yaqinini saqlab qo‘ying.",
  path: "/taskin",
});

export default function TaskinPage() {
  return (
    <div className="page-enter">
      <PageIntro eyebrow="Ko‘ngilga taskin" title="Bir fikr ba’zan butun kunni yengillashtiradi.">
        <p>
          Bu yerdagi so‘zlar seni ayblamaydi va “hammasi albatta yaxshi bo‘ladi”, deb va’da ham bermaydi. Ular shunchaki yoningda bir
          oz o‘tiradi. Shoshilmasdan o‘qi — bittasi ham yetarli.
        </p>
      </PageIntro>
      <ReflectionReader />
    </div>
  );
}
