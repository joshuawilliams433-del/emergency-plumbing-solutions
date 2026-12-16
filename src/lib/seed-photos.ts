import type { Img } from "./types";

/*
 * Starting background photo for each page: free-licence photos from
 * Wikimedia Commons, chosen and checked by hand. Each keeps its
 * photographer and licence, which the page shows as the licence requires.
 *
 * They load from Wikimedia at first. Admin → Photos → "Move to your own
 * storage" copies them into this site's own storage so they load faster.
 */

const W = "https://upload.wikimedia.org/wikipedia/commons";
const T = "https://thumb.wikimedia.org/wikipedia/commons/thumb";

function photo(
  url: string,
  urlSmall: string,
  width: number,
  height: number,
  alt: string,
  author: string,
  licence: string,
  licenceUrl: string,
  file: string
): Img {
  return {
    url,
    urlSmall,
    width,
    height,
    alt,
    focus: "center",
    credit: { author, licence, licenceUrl, source: `https://commons.wikimedia.org/wiki/File:${file}` },
  };
}

const BYSA2 = "https://creativecommons.org/licenses/by-sa/2.0";
const BYSA3 = "https://creativecommons.org/licenses/by-sa/3.0";
const BYSA4 = "https://creativecommons.org/licenses/by-sa/4.0";
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";

/** Keyed by page: "home", county slug, or town slug. */
export const SEED_PHOTOS: Record<string, Img> = {
  home: photo(
    `${W}/b/b9/South_Warwickshire_countryside_-_geograph.org.uk_-_8374269.jpg`,
    `${T}/b/b9/South_Warwickshire_countryside_-_geograph.org.uk_-_8374269.jpg/960px-South_Warwickshire_countryside_-_geograph.org.uk_-_8374269.jpg`,
    1600, 1069, "South Warwickshire countryside", "Philip Halling", "CC BY-SA 2.0", BYSA2,
    "South_Warwickshire_countryside_-_geograph.org.uk_-_8374269.jpg"
  ),
  warwickshire: photo(
    `${T}/3/3d/Cottages%2C_Astley_-_geograph.org.uk_-_5311502.jpg/1920px-Cottages%2C_Astley_-_geograph.org.uk_-_5311502.jpg`,
    `${T}/3/3d/Cottages%2C_Astley_-_geograph.org.uk_-_5311502.jpg/960px-Cottages%2C_Astley_-_geograph.org.uk_-_5311502.jpg`,
    1920, 1440, "Cottages in Astley, Warwickshire", "JThomas", "CC BY-SA 2.0", BYSA2,
    "Cottages,_Astley_-_geograph.org.uk_-_5311502.jpg"
  ),
  northamptonshire: photo(
    `${T}/8/8b/Fields_at_Lowick_-_geograph.org.uk_-_3271627.jpg/1920px-Fields_at_Lowick_-_geograph.org.uk_-_3271627.jpg`,
    `${T}/8/8b/Fields_at_Lowick_-_geograph.org.uk_-_3271627.jpg/960px-Fields_at_Lowick_-_geograph.org.uk_-_3271627.jpg`,
    1920, 1440, "Fields at Lowick, Northamptonshire", "David Purchase", "CC BY-SA 2.0", BYSA2,
    "Fields_at_Lowick_-_geograph.org.uk_-_3271627.jpg"
  ),
  "leamington-spa": photo(
    `${W}/8/8c/Leamington_Spa%2C_Parade_-_geograph.org.uk_-_5150214.jpg`,
    `${T}/8/8c/Leamington_Spa%2C_Parade_-_geograph.org.uk_-_5150214.jpg/960px-Leamington_Spa%2C_Parade_-_geograph.org.uk_-_5150214.jpg`,
    1600, 1064, "The Parade, Leamington Spa", "Christopher Hilton", "CC BY-SA 2.0", BYSA2,
    "Leamington_Spa,_Parade_-_geograph.org.uk_-_5150214.jpg"
  ),
  warwick: photo(
    `${T}/a/a3/56_High_Street%2C_Warwick_%28NHLE_Code_1364811%29_%28April_2026%29_%282%29.jpg/1920px-56_High_Street%2C_Warwick_%28NHLE_Code_1364811%29_%28April_2026%29_%282%29.jpg`,
    `${T}/a/a3/56_High_Street%2C_Warwick_%28NHLE_Code_1364811%29_%28April_2026%29_%282%29.jpg/960px-56_High_Street%2C_Warwick_%28NHLE_Code_1364811%29_%28April_2026%29_%282%29.jpg`,
    1920, 1097, "Timber-framed buildings on the High Street, Warwick", "Hassocks5489", "CC0", CC0,
    "56_High_Street,_Warwick_(NHLE_Code_1364811)_(April_2026)_(2).jpg"
  ),
  "stratford-upon-avon": photo(
    `${T}/d/d6/Stratford-Upon-Avon_%2C_Henley_Street_-_geograph.org.uk_-_3968426.jpg/1920px-Stratford-Upon-Avon_%2C_Henley_Street_-_geograph.org.uk_-_3968426.jpg`,
    `${T}/d/d6/Stratford-Upon-Avon_%2C_Henley_Street_-_geograph.org.uk_-_3968426.jpg/960px-Stratford-Upon-Avon_%2C_Henley_Street_-_geograph.org.uk_-_3968426.jpg`,
    1920, 1275, "Henley Street, Stratford-upon-Avon", "Lewis Clarke", "CC BY-SA 2.0", BYSA2,
    "Stratford-Upon-Avon_,_Henley_Street_-_geograph.org.uk_-_3968426.jpg"
  ),
  rugby: photo(
    `${T}/b/bf/Rugby_School_%26_statue_de_Webb_Ellis-2.jpg/1920px-Rugby_School_%26_statue_de_Webb_Ellis-2.jpg`,
    `${T}/b/bf/Rugby_School_%26_statue_de_Webb_Ellis-2.jpg/960px-Rugby_School_%26_statue_de_Webb_Ellis-2.jpg`,
    1920, 1440, "Rugby School and the William Webb Ellis statue, Rugby", "Rundvald", "CC BY-SA 4.0", BYSA4,
    "Rugby_School_%26_statue_de_Webb_Ellis-2.jpg"
  ),
  kenilworth: photo(
    `${T}/6/6e/Kenilworth_Castle_2016.jpg/1920px-Kenilworth_Castle_2016.jpg`,
    `${T}/6/6e/Kenilworth_Castle_2016.jpg/960px-Kenilworth_Castle_2016.jpg`,
    1920, 1280, "Kenilworth Castle", "DeFacto", "CC BY-SA 4.0", BYSA4,
    "Kenilworth_Castle_2016.jpg"
  ),
  southam: photo(
    `${W}/5/58/Market_Hill_-Southam_-Warwickshire.jpg`,
    `${T}/5/58/Market_Hill_-Southam_-Warwickshire.jpg/960px-Market_Hill_-Southam_-Warwickshire.jpg`,
    1644, 832, "Market Hill, Southam", "Ajuk", "Public domain", "",
    "Market_Hill_-Southam_-Warwickshire.jpg"
  ),
  "shipston-on-stour": photo(
    `${W}/c/ce/Shipston_On_Stour_-_geograph.org.uk_-_5429314.jpg`,
    `${T}/c/ce/Shipston_On_Stour_-_geograph.org.uk_-_5429314.jpg/960px-Shipston_On_Stour_-_geograph.org.uk_-_5429314.jpg`,
    1600, 1200, "Houses in Shipston-on-Stour", "Ian Rob", "CC BY-SA 2.0", BYSA2,
    "Shipston_On_Stour_-_geograph.org.uk_-_5429314.jpg"
  ),
  nuneaton: photo(
    `${W}/1/1c/Nuneatontownhall.JPG`,
    `${T}/1/1c/Nuneatontownhall.JPG/960px-Nuneatontownhall.JPG`,
    1600, 1200, "Nuneaton Town Hall", "Kaiser93", "CC0", CC0,
    "Nuneatontownhall.JPG"
  ),
  northampton: photo(
    `${T}/6/6d/18-21_Market_Square%2C_Northampton_-_geograph.org.uk_-_6526694.jpg/1920px-18-21_Market_Square%2C_Northampton_-_geograph.org.uk_-_6526694.jpg`,
    `${T}/6/6d/18-21_Market_Square%2C_Northampton_-_geograph.org.uk_-_6526694.jpg/960px-18-21_Market_Square%2C_Northampton_-_geograph.org.uk_-_6526694.jpg`,
    1920, 1280, "Market Square, Northampton", "Andrew Abbott", "CC BY-SA 2.0", BYSA2,
    "18-21_Market_Square,_Northampton_-_geograph.org.uk_-_6526694.jpg"
  ),
  brackley: photo(
    `${W}/4/43/Market_Place%2C_Brackley_-_geograph.org.uk_-_6634717.jpg`,
    `${T}/4/43/Market_Place%2C_Brackley_-_geograph.org.uk_-_6634717.jpg/960px-Market_Place%2C_Brackley_-_geograph.org.uk_-_6634717.jpg`,
    1920, 1280, "Market Place and Town Hall, Brackley", "David Howard", "CC BY-SA 2.0", BYSA2,
    "Market_Place,_Brackley_-_geograph.org.uk_-_6634717.jpg"
  ),
  daventry: photo(
    `${T}/8/8c/The_Burton_Memorial_and_the_Moot_Hall%2C_Daventry%2C_geograph_5717466_by_Humphrey_Bolton.jpg/1920px-The_Burton_Memorial_and_the_Moot_Hall%2C_Daventry%2C_geograph_5717466_by_Humphrey_Bolton.jpg`,
    `${T}/8/8c/The_Burton_Memorial_and_the_Moot_Hall%2C_Daventry%2C_geograph_5717466_by_Humphrey_Bolton.jpg/960px-The_Burton_Memorial_and_the_Moot_Hall%2C_Daventry%2C_geograph_5717466_by_Humphrey_Bolton.jpg`,
    1920, 1336, "The Burton Memorial and the Moot Hall, Daventry", "Humphrey Bolton", "CC BY-SA 2.0", BYSA2,
    "The_Burton_Memorial_and_the_Moot_Hall,_Daventry,_geograph_5717466_by_Humphrey_Bolton.jpg"
  ),
  towcester: photo(
    `${T}/2/22/Towcester_-_Watling_Street_-_geograph.org.uk_-_5263878.jpg/1920px-Towcester_-_Watling_Street_-_geograph.org.uk_-_5263878.jpg`,
    `${T}/2/22/Towcester_-_Watling_Street_-_geograph.org.uk_-_5263878.jpg/960px-Towcester_-_Watling_Street_-_geograph.org.uk_-_5263878.jpg`,
    1920, 1440, "Watling Street, Towcester", "Colin Smith", "CC BY-SA 2.0", BYSA2,
    "Towcester_-_Watling_Street_-_geograph.org.uk_-_5263878.jpg"
  ),
  wellingborough: photo(
    `${W}/8/87/Wellingborough_Market_Square_-_geograph.org.uk_-_7326774.jpg`,
    `${T}/8/87/Wellingborough_Market_Square_-_geograph.org.uk_-_7326774.jpg/960px-Wellingborough_Market_Square_-_geograph.org.uk_-_7326774.jpg`,
    1920, 1280, "Market Square, Wellingborough", "David Howard", "CC BY-SA 2.0", BYSA2,
    "Wellingborough_Market_Square_-_geograph.org.uk_-_7326774.jpg"
  ),
  kettering: photo(
    `${T}/8/85/Kettering_Market_Place.JPG/1920px-Kettering_Market_Place.JPG`,
    `${T}/8/85/Kettering_Market_Place.JPG/960px-Kettering_Market_Place.JPG`,
    1920, 1280, "Market Place, Kettering", "Reddo 9", "CC BY-SA 4.0", BYSA4,
    "Kettering_Market_Place.JPG"
  ),
  corby: photo(
    `${T}/1/1a/Corby_Cube.jpg/1920px-Corby_Cube.jpg`,
    `${T}/1/1a/Corby_Cube.jpg/960px-Corby_Cube.jpg`,
    1920, 1434, "The Corby Cube", "Cj1340", "CC BY-SA 3.0", BYSA3,
    "Corby_Cube.jpg"
  ),
};

/** True for photos still loading from Wikimedia rather than this site's storage. */
export function isWikimediaUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "upload.wikimedia.org" || host === "thumb.wikimedia.org";
  } catch {
    return false;
  }
}
