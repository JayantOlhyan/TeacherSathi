import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import styles from "./workspace.module.css";

export function WorkspaceHeading({title, description, children}: {
  title: [string, string];
  description: [string, string];
  children?: ReactNode;
}) {
  const lang = useLocale() === "hi" ? 1 : 0;
  return (
    <header className={styles.heading}>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-semibold leading-tight text-[#14532D] sm:text-3xl">{title[lang]}</h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#41584A]">{description[lang]}</p>
      </div>
      {children}
    </header>
  );
}
