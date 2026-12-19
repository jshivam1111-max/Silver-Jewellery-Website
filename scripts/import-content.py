"""Rebuild the private preview from the three SJ12–14 v01 task archives."""
import csv
import hashlib
import io
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1])
CONTENT = ROOT / "src/content"
IMAGES = ROOT / "public/images"


def load(task, member):
    path = "deliverables/" + member
    with ZipFile(SOURCE / (task + ".zip")) as archive:
        hashes = json.loads(archive.read(task + "/manifest.json"))["sha256"]
        data = archive.read(task + "/" + path)
        if hashlib.sha256(data).hexdigest() != hashes[path]:
            raise ValueError(f"Checksum mismatch in {task} for {path}")
        return data


def rows(data):
    return list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"))))


def subset(record, names):
    return {k: record[k] for k in names.split()}


def catalogue_file(path):
    return load("SJ14_catalogue_v01", path)


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


tokens = json.loads(load("SJ12_brand_v01", "brand_tokens.json"))
files = {
    CONTENT / "wordmark.svg": load("SJ12_brand_v01", "avela-loom-wordmark.svg"),
    CONTENT / "brand.json": encode(subset(tokens, "brand hero button colors display body")),
    CONTENT / "catalogue.json": catalogue_file("catalogue.json"),
}
catalogue = json.loads(files[CONTENT / "catalogue.json"])
if tokens["can_publish"] is not False or catalogue["can_publish"] is not False:
    raise ValueError("This importer accepts private preview records only")

# Preserve existing URLs for the six tiles and two responsive hero shots.
names = {key + "-C01": f"piece-{n}" for n, key in enumerate(
    ["SJ-E01", "SJ-N01", "SJ-B01", "SJ-N02", "SJ-E02", "SJ-R01"]
)}
names.update({"CMP-W01": "arc", "CMP-M01": "reed", "CMP-S01": "shared", "PKG-C01": "pack"})
images = {}
manifest = rows(load("SJ13_media_v01", "asset_manifest.csv"))
if manifest != rows(catalogue_file("asset_join.csv")):
    raise ValueError("Media and catalogue asset records disagree")
for row in manifest:
    asset_id = row["asset_id"]
    filename = names[asset_id] + ".webp"
    image = load("SJ13_media_v01", row["path"])
    if hashlib.sha256(image).hexdigest() != row["sha256"] or row["publication"] != "False":
        raise ValueError(asset_id)
    files[IMAGES / filename] = image
    images[asset_id] = dict(file=filename, products=row["product_ids"].split("|"),
                            alt=row["alt"], sha256=row["sha256"])
files[CONTENT / "images.json"] = encode(images)

copy = {}
for row in rows(catalogue_file("localised_copy.csv")):
    if row["publication"] != "False":
        raise ValueError(row["product_id"])
    locale = copy.setdefault(row["locale"], subset(row, "currency market category_label notice cta"))
    locale.setdefault("pieces", {})[row["product_id"]] = subset(row, "title proposed_measurements")
files[CONTENT / "locales.json"] = encode(copy)

metadata = {}
for row in rows(catalogue_file("seo_map.csv")):
    if row["index"] != "False" or row["sitemap"] != "False" or row["verified_canonical"]:
        raise ValueError(row["key"])
    metadata[row["key"]] = subset(row, "page_title meta_description")
files[CONTENT / "metadata.json"] = encode(metadata)

# Store plain text and typed link fragments. No raw HTML or future routes.
slugs = {p["slug"]: p["product_id"] for p in catalogue["products"]}
articles = catalogue_file("articles.md").decode().split("\n## ")[1:]
guides = {}
for key, article in zip(["hoops", "length", "wrist"], articles, strict=True):
    title, *paragraphs = article.strip().split("\n\n")
    body = []
    for paragraph in paragraphs:
        parts = re.split(r"\[([^\]]+)\]\(/silver/products/([\w-]+)/\)", paragraph)
        fragments = [parts[0]]
        for label, slug, tail in zip(parts[1::3], parts[2::3], parts[3::3], strict=True):
            fragments.extend([dict(text=label, id=slugs[slug]), tail])
        body.append(fragments)
    guides[key] = dict(title=title, body=body)
files[CONTENT / "guides.json"] = encode(guides)

sections = dict(section.strip().split("\n\n", 1) for section in
                catalogue_file("storefront_copy.md").decode().split("\n## ")[1:])
def entries(section):
    return re.findall(r"\*\*(.+?)\*\* (.+)", sections[section])

editorial = dict(intro=entries("Homepage")[0][1], gift=sections["Choosing a gift"],
                 faq=entries("Trust, care and questions"))
for key, (heading, text) in zip(["women", "men", "shared"], entries("Collections"), strict=True):
    editorial[key] = dict(title=heading.split(" / ")[1], text=text)
editorial["faq"] = [[q, a.replace("simulated checkout in Australian dollars",
                                  "simulated checkout in US or Australian dollars")]
                    for q, a in editorial["faq"]]
files[CONTENT / "editorial.json"] = encode(editorial)

CONTENT.mkdir(exist_ok=True)
for path, data in files.items():
    path.write_bytes(data)
print(f"Imported {len(images)} verified images, {len(copy)} locales and {len(guides)} guides.")
