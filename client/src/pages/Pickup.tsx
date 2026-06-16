import { Link } from "react-router-dom";
import {
  LargeTitle,
  Title2,
  Subtitle2,
  Body1,
  Button,
  Card,
  makeStyles,
  shorthands,
  tokens,
} from "@fluentui/react-components";
import {
  VehicleCarRegular,
  PhoneRegular,
  WrenchRegular,
  CheckmarkCircleRegular,
} from "@fluentui/react-icons";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("24px"),
  },
  hero: {
    position: "relative",
    borderRadius: tokens.borderRadiusXLarge,
    overflow: "hidden",
    color: "#fff",
    ...shorthands.padding("48px", "24px"),
    backgroundImage:
      "linear-gradient(135deg, rgba(15,52,96,0.92), rgba(83,29,90,0.86)), url('/garages/tools.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "260px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    "@media (min-width: 600px)": {
      ...shorthands.padding("72px", "48px"),
    },
  },
  heroTitle: { color: "#fff", maxWidth: "780px", lineHeight: "1.1" },
  heroAr: {
    color: "rgba(255,255,255,0.92)",
    marginTop: "12px",
    fontSize: "22px",
    direction: "rtl",
  },
  heroSub: {
    color: "rgba(255,255,255,0.9)",
    marginTop: "16px",
    fontSize: "16px",
    maxWidth: "640px",
  },
  heroCtas: {
    marginTop: "24px",
    display: "flex",
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
  },
  stepsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    ...shorthands.gap("16px"),
  },
  step: {
    ...shorthands.padding("20px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
    position: "relative",
  },
  stepHeader: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
  },
  stepBadge: {
    minWidth: "32px",
    height: "32px",
    ...shorthands.borderRadius("999px"),
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    color: "#fff",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: 700,
  },
  stepIcon: {
    color: tokens.colorBrandForeground1,
    fontSize: "22px",
    display: "inline-flex",
  },
  bulletList: {
    margin: 0,
    paddingLeft: "20px",
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
  },
  promiseRow: {
    display: "flex",
    alignItems: "flex-start",
    ...shorthands.gap("10px"),
  },
  checkIcon: {
    color: tokens.colorPaletteGreenForeground2,
    fontSize: "20px",
    flexShrink: 0,
    marginTop: "2px",
  },
  faqCard: {
    ...shorthands.padding("20px"),
  },
  faqRow: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
    marginBottom: "16px",
  },
  ctaCard: {
    ...shorthands.padding("28px", "24px"),
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    color: "#fff",
    textAlign: "center",
  },
  ctaTitle: {
    color: "#fff",
  },
  ctaAr: {
    color: "rgba(255,255,255,0.95)",
    fontSize: "18px",
    direction: "rtl",
    marginTop: "6px",
  },
  ctaBtns: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
    marginTop: "18px",
  },
  arabicBlock: {
    direction: "rtl",
    fontSize: "16px",
    lineHeight: 1.6,
  },
});

const STEPS = [
  {
    icon: <PhoneRegular />,
    title: "Book online",
    titleAr: "احجز أونلاين",
    body: "Pick a service and a time slot from the FixDrive app. Tap the pickup option, share your location (or type the address), add a photo of the spot if you want, and we're set.",
    bodyAr: "اختر الخدمة والوقت من تطبيق FixDrive، فعّل خيار التوصيل، شارك موقعك أو اكتب العنوان، وأرفق صورة للمكان إذا تبي — وانتهيت.",
  },
  {
    icon: <VehicleCarRegular />,
    title: "Choose: driver or flatbed",
    titleAr: "اختر: سائق أو شاحنة سحب",
    body: "🚗 Driver pickup — a driver comes, drives your car to the garage. Best for cars that work normally.   🚛 Flatbed truck — a winch loads your car onto a flatbed and trucks it in. Best when your car won't start, has a breakdown, or had an accident.",
    bodyAr: "🚗 سائق — سائق يجي ويسوق سيارتك للكراج. أفضل للسيارات الشغّالة.   🚛 شاحنة سحب — ونش يطلّع سيارتك على الشاحنة وينقلها. أفضل لو سيارتك ما تشتغل، فيها عطل، أو كانت بحادث.",
  },
  {
    icon: <WrenchRegular />,
    title: "The garage works on it",
    titleAr: "الكراج يخدم سيارتك",
    body: "We cooperate with trusted garages across Bahrain. They handle the service exactly as you booked, and we keep you updated.",
    bodyAr: "نحن نتعاون مع كراجات موثوقة في البحرين. هم يقدمون الخدمة كما اخترت، وإحنا نرسلك التحديثات.",
  },
  {
    icon: <CheckmarkCircleRegular />,
    title: "We return it to you",
    titleAr: "نرجّع السيارة لك",
    body: "Once the work is done and paid for, our driver brings your car back to wherever you want — home, work, anywhere.",
    bodyAr: "بعد ما يخلص الشغل وتدفع، السائق يرجّع السيارة لأي مكان تختاره — البيت، الشغل، أي مكان.",
  },
];

const PROMISES = [
  "Insurance covers your car while it's with our driver",
  "Same trusted garage network as our Garages page",
  "Live updates in the FixDrive app so you know what's happening",
  "Service price is confirmed with the garage before any work starts",
];

const FAQ = [
  {
    q: "Where do you pick up from?",
    a: "Anywhere it makes sense for you — home, work, mall, school, wherever your car is parked. Tap 'Use my current location' or type the address (house, road, block, area) when you book.",
  },
  {
    q: "What if my car isn't running?",
    a: "Pick 🚛 Flatbed truck instead of Driver when you book. We send a winch + flatbed that loads your car safely — even if the engine won't start, the battery is dead, or it had a collision. We handle it from your front door to the garage.",
  },
  {
    q: "Which garages do you work with?",
    a: "We cooperate with the garages you see on our Garages page — كراج حسين المدوب, كراج الزيمور, كراج كروان, كراج أبو عون, كراج بوابة مسقط, and سن تك البحرين. You pick the one you want when you book, and we take your car there.",
  },
  {
    q: "Do I have to be there for pickup?",
    a: "Not necessarily. You can hand the keys to anyone you trust (a family member, a colleague) and let us know in the booking notes. If it's a flatbed pickup, all we need is access to the vehicle.",
  },
  {
    q: "How much does pickup cost?",
    a: "Driver pickup is 4 BHD and flatbed transport is 10 BHD — flat round-trip rate that covers both bringing your car to the garage and returning it to you after the service. You can pay the driver in cash or BenefitPay when they arrive, or transfer it via BenefitPay from the booking confirmation screen.",
  },
];

export function Pickup() {
  const styles = useStyles();

  return (
    <section className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <LargeTitle className={styles.heroTitle}>
          We pick your car up. We bring it back.
        </LargeTitle>
        <div className={styles.heroAr}>نستلم سيارتك، ونرجعها لك بعد الخدمة.</div>
        <Body1 className={styles.heroSub}>
          You stay where you are — at home, at work, with the family. Our driver
          collects your car, takes it to one of our partner garages for the
          service you booked, and returns it to you when it's ready.
        </Body1>
        <div className={styles.heroCtas}>
          <Link to="/garages">
            <Button appearance="primary" size="large">Browse garages</Button>
          </Link>
          <Link to="/signin">
            <Button appearance="outline" size="large" style={{ color: "#fff", borderColor: "#fff" }}>
              Create an account
            </Button>
          </Link>
        </div>
      </div>

      {/* How it works — 4 steps */}
      <Title2>How it works · كيف تعمل الخدمة</Title2>
      <div className={styles.stepsGrid}>
        {STEPS.map((s, i) => (
          <Card key={s.title} className={styles.step}>
            <div className={styles.stepHeader}>
              <span className={styles.stepBadge}>{i + 1}</span>
              <span className={styles.stepIcon}>{s.icon}</span>
            </div>
            <Subtitle2>{s.title}</Subtitle2>
            <Body1>{s.body}</Body1>
            <Body1 className={styles.arabicBlock}>
              <strong>{s.titleAr}</strong> — {s.bodyAr}
            </Body1>
          </Card>
        ))}
      </div>

      {/* What we promise */}
      <Card className={styles.faqCard}>
        <Title2>What we promise</Title2>
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {PROMISES.map((p) => (
            <div key={p} className={styles.promiseRow}>
              <CheckmarkCircleRegular className={styles.checkIcon} />
              <Body1>{p}</Body1>
            </div>
          ))}
        </div>
      </Card>

      {/* FAQ */}
      <Card className={styles.faqCard}>
        <Title2>Common questions</Title2>
        <div style={{ marginTop: 16 }}>
          {FAQ.map((row) => (
            <div key={row.q} className={styles.faqRow}>
              <Subtitle2>{row.q}</Subtitle2>
              <Body1>{row.a}</Body1>
            </div>
          ))}
        </div>
      </Card>

      {/* Bottom CTA */}
      <Card className={styles.ctaCard}>
        <Title2 className={styles.ctaTitle}>Ready to skip the drive?</Title2>
        <div className={styles.ctaAr}>جاهز نوصلك؟</div>
        <div className={styles.ctaBtns}>
          <Link to="/garages">
            <Button appearance="primary" size="large">Book a service</Button>
          </Link>
          <Link to="/rentals">
            <Button appearance="outline" size="large" style={{ color: "#fff", borderColor: "#fff" }}>
              See rentals
            </Button>
          </Link>
        </div>
      </Card>
    </section>
  );
}
