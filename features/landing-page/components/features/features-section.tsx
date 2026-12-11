import { FEATURE_CANVAS } from "@/features/landing-page/components/features/features-content"
import { FeatureCluster } from "@/features/landing-page/components/features/feature-cluster"
import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"

/** Eighth homepage section: the platform features bubbles from the design. */

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="overflow-hidden py-16"
      style={{
        background:
          "radial-gradient(ellipse at 50% 38%, #fbfcff 0%, #f0f4ff 46%, #f2f0fd 100%)",
      }}
    >
      <div className="mx-auto w-[80vw]">
        <h2 className="text-center text-[clamp(2rem,4vw,3.15rem)] leading-none font-extrabold tracking-[-0.03em]">
          <span className="relative inline-block text-neutral-950">
            Features
            <LimeScribble className="absolute -right-2 -bottom-7 h-9 w-[15.75rem] max-w-none" />
          </span>
        </h2>

        <div className="mt-10 w-full" style={{ containerType: "inline-size" }}>
          <div
            className="relative"
            style={{ height: `calc(100cqw * ${FEATURE_CANVAS.height / FEATURE_CANVAS.width})` }}
          >
            <div
              className="absolute top-0 left-0"
              style={{
                width: FEATURE_CANVAS.width,
                transform: `scale(calc(100cqw / ${FEATURE_CANVAS.width}px))`,
                transformOrigin: "top left",
              }}
            >
              <FeatureCluster />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
