import type { ComponentType, ReactNode } from "react";
import Image from "next/image";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { d2Coding } from "@/app/fonts";
import { MacWindow } from "@/components/ui/mac-window";
import { GithubIcon, InstagramIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

const PAGE_ID = "about-page";

type Education = {
  school: string;
  major: string;
  period: string;
};

type Contact = {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  href: string;
  text: string;
  external?: boolean;
};

const EDUCATION: Education[] = [
  {
    school: "가톨릭대학교 Catholic University of Korea",
    major: "철학과, Department of Philosophy",
    period: "2021.03 - 2023.03",
  },
  {
    school: "독학학위제 Bachelor's Degree Examination for Self-Education",
    major: "영문학 전공, English major",
    period: "2020.01 - 2021.01",
  },
];

const CONTACTS: Contact[] = [
  {
    label: "Email",
    Icon: EnvelopeIcon,
    href: "mailto:yoonjeongho33@gmail.com",
    text: "yoonjeongho33@gmail.com",
  },
  {
    label: "GitHub",
    Icon: GithubIcon,
    href: "https://github.com/yoon-jeong-ho15",
    text: "yoon-jeong-ho15",
    external: true,
  },
  {
    label: "Instagram",
    Icon: InstagramIcon,
    href: "https://instagram.com/whyalwaysme5",
    text: "@whyalwaysme5",
    external: true,
  },
];

function InfoCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col border border-muted/60 p-4 bg-surface rounded-md shadow-sm transition-colors hover:border-muted">
      {children}
    </div>
  );
}

function EducationCard({ school, major, period }: Education) {
  return (
    <InfoCard>
      <span className="font-semibold text-base mb-0.5">{school}</span>
      <span className="text-text-secondary">{major}</span>
      <span className="text-xs text-text-muted mt-2 font-mono">{period}</span>
    </InfoCard>
  );
}

function ContactCard({ label, Icon, href, text, external }: Contact) {
  return (
    <InfoCard>
      <div className="flex items-center gap-2 mb-1 text-text-secondary">
        <Icon className="size-4" />
        <span className="text-xs uppercase tracking-wider font-semibold">{label}</span>
      </div>
      <a
        href={href}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        className="font-semibold text-base text-foreground hover:underline break-all"
      >
        {text}
      </a>
    </InfoCard>
  );
}

export default function Page() {
  const dragOptions = { randomizePosition: true, containerSelector: `#${PAGE_ID}` };

  return (
    <div
      id={PAGE_ID}
      className={cn(
        d2Coding.className,
        "flex flex-col lg:grid lg:grid-cols-3 gap-4 px-8 items-start mb-16 min-h-screen",
      )}
    >
      <MacWindow title="윤정호 yoon jeong ho" size="md" titleAs="h1" draggable={dragOptions} className="w-full max-w-xs">
        <div className="flex flex-col p-4">
          <div className="flex p-1 bg-surface">
            <Image src="/s.jpg" alt="portrait" width={304} height={304} className="w-full h-auto rounded-sm object-cover" />
          </div>
          <div>born 1994</div>
          <div>loc : Seoul</div>
        </div>
      </MacWindow>

      <MacWindow title="education" size="md" titleAs="h1" draggable={dragOptions} className="w-full max-w-xl">
        <div className="flex flex-col gap-3 p-4 text-sm">
          {EDUCATION.map((education) => (
            <EducationCard key={education.school} {...education} />
          ))}
        </div>
      </MacWindow>

      <MacWindow title="contact" size="md" titleAs="h1" draggable={dragOptions} className="w-full max-w-xl">
        <div className="flex flex-col gap-3 p-4 text-sm">
          {CONTACTS.map((contact) => (
            <ContactCard key={contact.label} {...contact} />
          ))}
        </div>
      </MacWindow>
    </div>
  );
}
