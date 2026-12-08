#!/usr/bin/env python3
"""Build an offline catalog from Wikidata and Wikivoyage for bundled countries.

Usage:
  python tool/fetch_open_travel_catalog.py

The generated JSON is bundled with the app. Wikidata fields are CC0; the
Wikivoyage article excerpts are CC BY-SA 4.0 and retain article-level links.
"""
import argparse
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "data" / "wikivoyage_catalog.json"
CACHE_DIR = ROOT / "build" / "open_travel_catalog_cache"
USER_AGENT = (
    "TravelExplorerOfflineCatalog/1.0 "
    "(public Wikidata and Wikivoyage content import)"
)
WIKIDATA_SPARQL = "https://query.wikidata.org/sparql"
QLEVER_SPARQL = "https://qlever.dev/api/wikidata"
WIKIVOYAGE_API = "https://en.wikivoyage.org/w/api.php"

COUNTRIES = {
    "in": ("Q668", "India"),
    "eg": ("Q79", "Egypt"),
    "jp": ("Q17", "Japan"),
    "id": ("Q252", "Indonesia"),
    "lk": ("Q854", "Sri Lanka"),
    "np": ("Q837", "Nepal"),
    "th": ("Q869", "Thailand"),
    "vn": ("Q881", "Vietnam"),
    "ae": ("Q878", "United Arab Emirates"),
    "mv": ("Q826", "Maldives"),
    "sg": ("Q334", "Singapore"),
    "fr": ("Q142", "France"),
    "it": ("Q38", "Italy"),
    "ch": ("Q39", "Switzerland"),
    "es": ("Q29", "Spain"),
    "gb": ("Q145", "United Kingdom"),
    "us": ("Q30", "United States"),
    "au": ("Q408", "Australia"),
    "nz": ("Q664", "New Zealand"),
}

DESTINATION_TYPE = re.compile(
    r"\b(city|town|village|human settlement|settlement|resort|oasis|island)\b",
    re.I,
)
PLACE_TYPE = re.compile(
    r"\b(archaeological|unesco world heritage|temple|pyramid|tomb|necropolis|"
    r"monument|museum|mountain|national park|park|valley|shrine|mosque|church|"
    r"lake|waterfall|cave|fortress|fort|castle|palace|historic site|heritage "
    r"site|ruins|reef|beach|nature reserve)\b",
    re.I,
)
NON_TRAVEL_TYPE = re.compile(
    r"\b(country|continent|language|river|sea|ocean|civilization|ethnic group|"
    r"religion|people|province|governorate|railway|airport|school|university)\b",
    re.I,
)

# Egypt receives a deeper first pass; other countries get new entries in
# addition to their existing curated catalog.
CAPS = {country_id: (12, 12) for country_id in COUNTRIES}
CAPS["eg"] = (80, 120)
QUERY_DESCRIPTION_PATTERN = (
    "city|town|village|human settlement|settlement|resort|oasis|island|"
    "archaeological|unesco world heritage|temple|pyramid|tomb|necropolis|"
    "monument|museum|mountain|national park|park|valley|shrine|mosque|church|"
    "lake|waterfall|cave|fortress|fort|castle|palace|historic site|heritage "
    "site|ruins|reef|beach|nature reserve"
)


class RateLimitDeferred(RuntimeError):
    pass


def get_json(url, params, *, timeout=60, retry_after=5):
    query = url + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(
        query,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        },
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code == 429 or error.code >= 500:
                header = error.headers.get("Retry-After")
                if header and header.isdigit():
                    delay = int(header)
                elif error.code == 429:
                    delay = retry_after
                else:
                    delay = 5 * (attempt + 1)
                if delay > 120:
                    raise RateLimitDeferred(
                        f"Service requested a {delay}s cooldown; rerun later."
                    ) from error
                print(
                    f"API returned {error.code}; retrying in {delay}s.",
                    file=sys.stderr,
                )
                time.sleep(delay)
                continue
            raise
        except (TimeoutError, urllib.error.URLError):
            if attempt == 2:
                raise
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"Unable to fetch {url}")


def sparql_query(country_qid, endpoint):
    query = f"""
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>
PREFIX wikibase: <http://wikiba.se/ontology#>
SELECT DISTINCT ?item ?country ?name ?nameAr ?description ?coord ?article ?sitelinks
WHERE {{
  VALUES ?country {{ wd:{country_qid} }}
  ?item wdt:P17 ?country;
        wdt:P625 ?coord;
        rdfs:label ?name.
  FILTER(LANG(?name) = "en")
  ?item schema:description ?description.
  FILTER(LANG(?description) = "en")
  FILTER(REGEX(LCASE(STR(?description)), "{QUERY_DESCRIPTION_PATTERN}"))
  ?article schema:about ?item;
           schema:isPartOf <https://en.wikivoyage.org/>.
  ?item wikibase:sitelinks ?sitelinks.
  OPTIONAL {{
    ?item rdfs:label ?nameAr.
    FILTER(LANG(?nameAr) = "ar")
  }}
}}
ORDER BY DESC(?sitelinks)
LIMIT 1200
"""
    params = {"query": query}
    if endpoint == WIKIDATA_SPARQL:
        params["format"] = "json"
    response = get_json(
        endpoint,
        params,
        timeout=120,
        retry_after=60,
    )
    return response["results"]["bindings"]


def country_bindings(country_id, country_qid, refresh):
    cache_path = CACHE_DIR / f"{country_id}.json"
    if cache_path.exists() and not refresh:
        return json.loads(cache_path.read_text(encoding="utf-8"))

    try:
        bindings = sparql_query(country_qid, WIKIDATA_SPARQL)
    except (
        RateLimitDeferred,
        RuntimeError,
        urllib.error.URLError,
        TimeoutError,
    ) as error:
        print(
            f"{country_id}: Wikidata Query Service unavailable ({error}); "
            "trying the QLever Wikidata mirror.",
            file=sys.stderr,
        )
        bindings = sparql_query(country_qid, QLEVER_SPARQL)
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(
        json.dumps(bindings, ensure_ascii=False), encoding="utf-8"
    )
    return bindings


def classify(description):
    description = description or ""
    if NON_TRAVEL_TYPE.search(description):
        return None
    if DESTINATION_TYPE.search(description):
        return "destination"
    if PLACE_TYPE.search(description):
        return "place"
    return None


def coordinates(wkt):
    match = re.fullmatch(
        r"Point\(([-\d.]+)\s+([-\d.]+)\)",
        wkt,
        flags=re.IGNORECASE,
    )
    if not match:
        return None
    lng, lat = map(float, match.groups())
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        return None
    return lat, lng


def extract_article_titles(entries):
    titles = sorted({entry["wikivoyageTitle"] for entry in entries})
    cache_path = CACHE_DIR / "wikivoyage_articles.json"
    output = (
        json.loads(cache_path.read_text(encoding="utf-8"))
        if cache_path.exists()
        else {}
    )
    missing_titles = [title for title in titles if title not in output]
    for start in range(0, len(missing_titles), 40):
        batch = missing_titles[start : start + 40]
        try:
            result = get_json(
                WIKIVOYAGE_API,
                {
                    "action": "query",
                    "titles": "|".join(batch),
                    "prop": "extracts|info",
                    "exintro": "1",
                    "explaintext": "1",
                    "exchars": "1800",
                    "inprop": "url",
                    "redirects": "1",
                    "format": "json",
                    "formatversion": "2",
                },
                timeout=45,
            )
        except (RuntimeError, urllib.error.URLError, TimeoutError) as error:
            print(
                f"Could not fetch Wikivoyage article batch; "
                f"using Wikidata descriptions: {error}",
                file=sys.stderr,
            )
            break
        for page in result.get("query", {}).get("pages", []):
            text = re.sub(r"\s+", " ", page.get("extract", "")).strip()
            if text:
                output[page["title"]] = {
                    "text": text[:900].rsplit(" ", 1)[0].rstrip(" ,;:") + "…",
                    "url": page.get(
                        "fullurl",
                        "https://en.wikivoyage.org/wiki/"
                        + urllib.parse.quote(page["title"].replace(" ", "_")),
                    ),
                }
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(
            json.dumps(output, ensure_ascii=False), encoding="utf-8"
        )
        time.sleep(1)
    return output


def build(refresh=False):
    country_ids = {qid: country_id for country_id, (qid, _) in COUNTRIES.items()}
    best = {}
    failed_countries = []
    cooldown_requested = False
    for country_id, (country_qid, country_name) in COUNTRIES.items():
        try:
            bindings = country_bindings(country_id, country_qid, refresh)
        except RateLimitDeferred as error:
            print(f"{country_name}: {error}", file=sys.stderr)
            failed_countries.append(country_id)
            cooldown_requested = True
            break
        except (RuntimeError, urllib.error.URLError, TimeoutError) as error:
            print(f"{country_name}: import failed: {error}", file=sys.stderr)
            failed_countries.append(country_id)
            continue

        print(f"{country_name}: received {len(bindings)} candidate records")
        for row in bindings:
            qid = row["item"]["value"].rsplit("/", 1)[-1]
            row_country_id = country_ids[
                row["country"]["value"].rsplit("/", 1)[-1]
            ]
            point = coordinates(row["coord"]["value"])
            if not point:
                continue
            name = row["name"]["value"].strip()
            description = row.get("description", {}).get("value", "").strip()
            kind = classify(description)
            if not kind or not name:
                continue
            article_uri = row["article"]["value"]
            title = urllib.parse.unquote(
                article_uri.rsplit("/wiki/", 1)[-1]
            ).replace("_", " ")
            candidate = {
                "id": qid,
                "countryId": row_country_id,
                "kind": kind,
                "name": name,
                "nameAr": row.get("nameAr", {}).get("value"),
                "description": description,
                "lat": point[0],
                "lng": point[1],
                "wikidataUrl": f"https://www.wikidata.org/wiki/{qid}",
                "wikivoyageTitle": title,
                "wikivoyageUrl": article_uri.replace("http://", "https://"),
                "sitelinks": int(row["sitelinks"]["value"]),
            }
            key = (row_country_id, qid)
            if key not in best or candidate["sitelinks"] > best[key]["sitelinks"]:
                best[key] = candidate
        time.sleep(1)

    grouped = {country_id: {"destination": [], "place": []} for country_id in COUNTRIES}
    for candidate in best.values():
        grouped[candidate["countryId"]][candidate["kind"]].append(candidate)

    entries = []
    for country_id, values in grouped.items():
        for kind in ("destination", "place"):
            values[kind].sort(
                key=lambda entry: (-entry["sitelinks"], entry["name"].casefold())
            )
            entries.extend(values[kind][: CAPS[country_id][kind == "place"]])

    article_text = extract_article_titles(entries)
    for entry in entries:
        article = article_text.get(entry["wikivoyageTitle"])
        if article:
            entry["wikivoyageIntro"] = article["text"]
            entry["wikivoyageUrl"] = article["url"]
        else:
            entry["wikivoyageIntro"] = ""
        entry.pop("sitelinks", None)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "coverage": {
            "countriesRequested": len(COUNTRIES),
            "countriesFailed": failed_countries,
        },
        "sources": [
            {
                "name": "Wikidata",
                "url": "https://www.wikidata.org/",
                "license": "CC0 1.0",
            },
            {
                "name": "Wikivoyage",
                "url": "https://www.wikivoyage.org/",
                "license": "CC BY-SA 4.0",
            },
        ],
        "entries": entries,
    }
    OUTPUT.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    counts = Counter((entry["countryId"], entry["kind"]) for entry in entries)
    for country_id, (_, country_name) in COUNTRIES.items():
        print(
            f"{country_name}: {counts[country_id, 'destination']} destinations, "
            f"{counts[country_id, 'place']} places"
        )
    print(f"Wrote {len(entries)} entries to {OUTPUT}")
    return failed_countries, cooldown_requested


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="ignore cached Wikidata country queries and refresh them",
    )
    args = parser.parse_args()
    failures, cooldown_requested = build(refresh=args.refresh)
    if failures:
        print(
            f"Snapshot is partial; {len(failures)} country query(s) failed. "
            "Cached results were retained for the next run.",
            file=sys.stderr,
        )
        raise SystemExit(2 if cooldown_requested else 1)
