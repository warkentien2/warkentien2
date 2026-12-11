import type { Locale } from "../content/site";
import { contactLinks, mailRequests, resumeContactCopy } from "../content/contact";
import { ArrowIcon } from "./ArrowIcon";
import styles from "./ResumeRequest.module.css";

/** Native popovers keep both contact choices usable before hydration and without JS. */
export function ResumeRequest({
  locale,
  label,
  placement,
}: {
  locale: Locale;
  label: string;
  placement: "header" | "hero";
}) {
  const text = resumeContactCopy[locale];
  const id = `resume-request-${placement}-${locale}`;
  return (
    <>
      <button
        type="button"
        className={`${styles.trigger} ${placement === "header" ? "header-resume" : `text-link ${styles.plainTrigger}`}`}
        popoverTarget={id}
        aria-haspopup="dialog"
        aria-controls={id}
        data-analytics-event="resume-options"
      >
        {label} <ArrowIcon />
      </button>
      <div
        id={id}
        popover="auto"
        role="dialog"
        className={styles.panel}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <div className={styles.heading}>
          <h2 id={`${id}-title`}>{text.title}</h2>
          <button type="button" className={styles.close} popoverTarget={id} popoverTargetAction="hide">
            {text.close} <span aria-hidden="true">×</span>
          </button>
        </div>
        <p id={`${id}-description`}>{text.description}</p>
        <div className={styles.actions}>
          <a className={styles.option} href={mailRequests.resume} autoFocus data-analytics-event="link-resume-email">
            {text.email} <ArrowIcon />
          </a>
          <a className={styles.option} href={contactLinks.linkedIn} target="_blank" rel="noopener noreferrer" data-analytics-event="link-linkedin">
            <span>{text.linkedIn}<span className="sr-only"> ({text.newTab})</span></span> <ArrowIcon />
          </a>
        </div>
      </div>
    </>
  );
}
