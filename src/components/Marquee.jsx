import { useT } from '../site';

/* Slow editorial ticker of the practice fields between hero and intro.
   A plain CSS loop (see .marquee__track): the list is repeated four times
   so the strip stays full on wide screens, and the track moves by exactly
   half its width before starting again, so the loop has no visible seam.
   It pauses on hover and stays still for visitors who reduce motion. */
export default function Marquee() {
  const t = useT();
  const areas = t('practice.areas');
  const items = [...areas, ...areas, ...areas, ...areas];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {items.map((p, i) => (
          <span className="marquee__item" key={i}>
            <span>{p.title}</span>
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}
