import { assets } from '../content/assetManifest'
import { hero } from '../content/siteContent'
import Image from './Image'

export default function Hero() {
  return (
    <section id="home" className="hero" aria-label="Welcome">
      <div className="container hero__inner">
        <div className="hero__text">
          <h1 className="hero__headline">
            {hero.headline.map((line) => <span key={line}>{line} </span>)}
          </h1>
          {hero.intro && <p className="hero__intro">{hero.intro}</p>}
          {hero.cta && <a className="btn btn--gold" href={hero.cta.href}>{hero.cta.label}</a>}
        </div>
        <div className="hero__icon">
          <Image asset={assets.icon} eager />
        </div>
      </div>
    </section>
  )
}
