import type { PhotoCredit as Credit } from "../../lib/types";

/** Small credit for free-licence photos, as the licence requires. */
export default function PhotoCredit({ credit }: { credit: Credit }) {
  return (
    <p className="epsPhotoCredit">
      Photo:{" "}
      <a href={credit.source} target="_blank" rel="noopener noreferrer nofollow">
        {credit.author || "Wikimedia Commons"}
      </a>
      {credit.licence && (
        <>
          ,{" "}
          {credit.licenceUrl ? (
            <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer nofollow">
              {credit.licence}
            </a>
          ) : (
            credit.licence
          )}
        </>
      )}
    </p>
  );
}
