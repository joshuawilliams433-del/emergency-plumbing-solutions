import { Phone } from "lucide-react";
import { telHref } from "../../lib/site";
import type { NavCounty, SiteSettings } from "../../lib/types";
import { CookieSettingsLink } from "./Analytics";

export default function Footer({ settings, nav }: { settings: SiteSettings; nav: NavCounty[] }) {
  return (
    <footer className="epsFooter">
      <div className="epsFooterInner">
        <div>
          <strong className="epsFooterBrand">{settings.brandName}</strong>
          <p>{settings.footerText}</p>
          {settings.linkedSite.show && settings.linkedSite.note && (
            <p>
              {settings.linkedSite.note}{" "}
              <a href={settings.linkedSite.url}>{settings.linkedSite.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>
            </p>
          )}
          <p className="epsFooterPhones">
            {settings.phones.map((phone) => (
              <a key={phone.number} href={telHref(phone.number)}>
                <Phone size={14} aria-hidden="true" /> {phone.display}
              </a>
            ))}
          </p>
        </div>
        <nav aria-label="Counties we cover">
          {nav.map((county) => (
            <a key={county.path} href={county.path}>
              Plumber in {county.name}
            </a>
          ))}
          <a href="/recent-work">Recent work</a>
        </nav>
        <nav aria-label="Legal">
          <a href="/privacy">Privacy notice</a>
          <CookieSettingsLink />
        </nav>
      </div>
      <p className="epsFooterSmall">
        © {new Date().getFullYear()} {settings.brandName}
      </p>
    </footer>
  );
}
