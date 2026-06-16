import { useEffect, useState } from "react";
import { makeStyles, mergeClasses, shorthands } from "@fluentui/react-components";
import { WrenchScrewdriver24Filled } from "@fluentui/react-icons";

// 7 scenes, ~4 sec each ≈ 30s total. Loops at the end.

type Scene = {
  bg: string;          // background image (from /public)
  overlay?: string;    // gradient overlay over the bg
  align?: "center" | "left" | "right";
  badge?: string;      // small chip above title (e.g. EN)
  titleEn: string;
  titleAr: string;
  caption?: string;
  rows?: { make: string; model: string; price: number; img: string }[];
};

const SCENES: Scene[] = [
  // 1. Brand intro
  {
    bg: "/garages/lift.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.92), rgba(83,29,90,0.88))",
    titleEn: "FixDrive",
    titleAr: "كراجات البحرين أونلاين",
    caption: "Bahrain garages, online.",
  },
  // 2. Promise
  {
    bg: "/garages/mechshop.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.78), rgba(0,0,0,0.55))",
    titleEn: "Book any garage in seconds",
    titleAr: "احجز كراجك في ثوانٍ",
    caption: "Real garages, real time slots — no phone tag.",
  },
  // 3. 6 real garages
  {
    bg: "/garages/kwikfit1.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.55), rgba(83,29,90,0.65))",
    badge: "6 garages across Bahrain",
    titleEn: "Jidhafs · Salmabad · Seef",
    titleAr: "جدحفص · سلماباد · السيف",
    caption: "Madoub · Zaimour · Karawan · Abu Awn · Mascot Gate · Sun-Tech",
  },
  // 4. Pickup & rentals
  {
    bg: "/garages/tools.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.85), rgba(83,29,90,0.7))",
    titleEn: "Home pickup. Rental cars.",
    titleAr: "نوصلك سيارة بديلة لين ما تخلص",
    caption: "Pickup your car from home. Rent another while yours is in.",
  },
  // 5. Rentals showcase
  {
    bg: "/cars/cayenne.jpg",
    overlay: "linear-gradient(0deg, rgba(15,52,96,0.95) 0%, rgba(15,52,96,0.4) 60%, rgba(15,52,96,0.0) 100%)",
    titleEn: "From 5 BHD a day",
    titleAr: "تأجير من 5 دنانير",
    rows: [
      { make: "Toyota", model: "Corolla", price: 7, img: "/cars/corolla.jpg" },
      { make: "Honda", model: "Civic", price: 9, img: "/cars/civic.jpg" },
      { make: "Porsche", model: "Cayenne", price: 45, img: "/cars/cayenne.jpg" },
    ],
  },
  // 6. Luxury
  {
    bg: "/cars/rangerover.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.6), rgba(83,29,90,0.8))",
    badge: "Premium fleet",
    titleEn: "Range Rover · LX 600 · Cayenne",
    titleAr: "سيارات فاخرة",
    caption: "Reserve a luxury rental in a tap.",
  },
  // 7. Outro
  {
    bg: "/garages/kwikfit2.jpg",
    overlay: "linear-gradient(135deg, rgba(15,52,96,0.94), rgba(83,29,90,0.92))",
    titleEn: "FixDrive",
    titleAr: "fixdrive.pages.dev",
    caption: "Open it on your phone.",
  },
];

const SCENE_MS = 4000;

const useStyles = makeStyles({
  root: {
    position: "fixed",
    inset: 0,
    overflow: "hidden",
    backgroundColor: "#0f3460",
    color: "#fff",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  layer: {
    position: "absolute",
    inset: 0,
    opacity: 0,
    transitionProperty: "opacity, transform",
    transitionDuration: "900ms",
    transitionTimingFunction: "ease-in-out",
    backgroundSize: "cover",
    backgroundPosition: "center",
    transform: "scale(1.05)",
  },
  layerActive: {
    opacity: 1,
    transform: "scale(1.0)",
  },
  shade: {
    position: "absolute",
    inset: 0,
  },
  content: {
    position: "relative",
    zIndex: 2,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    ...shorthands.padding("32px", "24px"),
  },
  badge: {
    fontSize: "12px",
    letterSpacing: "1.5px",
    textTransform: "uppercase",
    backgroundColor: "rgba(255,255,255,0.18)",
    backdropFilter: "blur(4px)",
    color: "#fff",
    ...shorthands.padding("6px", "14px"),
    ...shorthands.borderRadius("999px"),
    marginBottom: "16px",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("14px"),
    marginBottom: "8px",
  },
  brandIcon: {
    width: "56px",
    height: "56px",
    ...shorthands.borderRadius("14px"),
    backgroundImage: "linear-gradient(135deg, #fff, #d7d2ff)",
    color: "#0f3460",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
  },
  titleEn: {
    fontSize: "44px",
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: "-1px",
    margin: 0,
    maxWidth: "92vw",
  },
  titleAr: {
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: 1.3,
    margin: "8px 0 0",
    color: "rgba(255,255,255,0.92)",
    direction: "rtl",
    maxWidth: "92vw",
  },
  caption: {
    fontSize: "17px",
    marginTop: "18px",
    maxWidth: "560px",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 1.4,
  },
  rentalGrid: {
    display: "flex",
    ...shorthands.gap("12px"),
    marginTop: "28px",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  rentalCard: {
    width: "150px",
    backgroundColor: "rgba(255,255,255,0.95)",
    ...shorthands.borderRadius("12px"),
    overflow: "hidden",
    color: "#0f3460",
    boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
  },
  rentalImg: {
    width: "100%",
    aspectRatio: "16 / 10",
    objectFit: "cover",
    display: "block",
  },
  rentalBody: {
    ...shorthands.padding("8px", "10px"),
  },
  rentalMake: {
    fontWeight: 600,
    fontSize: "13px",
  },
  rentalPrice: {
    fontSize: "15px",
    fontWeight: 700,
    color: "#531d5a",
  },
  progress: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "3px",
    display: "flex",
    ...shorthands.gap("4px"),
    ...shorthands.padding("8px"),
    zIndex: 5,
  },
  segment: {
    height: "3px",
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
    ...shorthands.borderRadius("3px"),
  },
  segmentFill: {
    height: "100%",
    width: "0%",
    backgroundColor: "#fff",
    transitionProperty: "width",
    transitionTimingFunction: "linear",
  },
  segmentFillDone: { width: "100%" },
  segmentFillActive: { width: "100%", transitionDuration: `${SCENE_MS}ms` },
  fab: {
    position: "absolute",
    bottom: "20px",
    right: "20px",
    zIndex: 5,
    color: "rgba(255,255,255,0.55)",
    fontSize: "12px",
    letterSpacing: "1px",
    textTransform: "uppercase",
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
  },
});

export function Demo() {
  const styles = useStyles();
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setI((x) => (x + 1) % SCENES.length), SCENE_MS);
    return () => clearTimeout(t);
  }, [i]);

  return (
    <div className={styles.root}>
      <div className={styles.progress}>
        {SCENES.map((_, idx) => (
          <div key={idx} className={styles.segment}>
            <div
              className={mergeClasses(
                styles.segmentFill,
                idx < i && styles.segmentFillDone,
                idx === i && styles.segmentFillActive
              )}
            />
          </div>
        ))}
      </div>

      {SCENES.map((s, idx) => (
        <div
          key={idx}
          className={mergeClasses(styles.layer, idx === i && styles.layerActive)}
          style={{ backgroundImage: `url('${s.bg}')` }}
        >
          <div className={styles.shade} style={{ backgroundImage: s.overlay }} />
          <div className={styles.content}>
            {s.badge && <div className={styles.badge}>{s.badge}</div>}
            {idx === 0 || idx === SCENES.length - 1 ? (
              <div className={styles.brandRow}>
                <span className={styles.brandIcon}>
                  <WrenchScrewdriver24Filled />
                </span>
              </div>
            ) : null}
            <h1 className={styles.titleEn}>{s.titleEn}</h1>
            <h2 className={styles.titleAr}>{s.titleAr}</h2>
            {s.caption && <p className={styles.caption}>{s.caption}</p>}
            {s.rows && (
              <div className={styles.rentalGrid}>
                {s.rows.map((r) => (
                  <div key={r.model} className={styles.rentalCard}>
                    <img src={r.img} alt={r.model} className={styles.rentalImg} />
                    <div className={styles.rentalBody}>
                      <div className={styles.rentalMake}>{r.make} {r.model}</div>
                      <div className={styles.rentalPrice}>{r.price} BHD / day</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      <div className={styles.fab}>fixdrive.pages.dev</div>
    </div>
  );
}
