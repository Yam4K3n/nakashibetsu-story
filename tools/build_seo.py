#!/usr/bin/env python3
"""
検索エンジン向けの情報（構造化データとサイトマップの更新日）を data.js から作り直すツール。

  使い方（このフォルダの1つ上＝サイトのフォルダで実行）:
      python3 tools/build_seo.py              # 更新日は今日（日本時間）
      python3 tools/build_seo.py 2026-12-14   # 更新日を指定

  行うこと:
    1. assets/js/data.js のエピソード・スポットを読み、index.html の
       <!-- SEO:JSON-LD --> 〜 <!-- /SEO:JSON-LD --> の間の構造化データ（JSON-LD）を書き直す
       （画面の見た目は一切変わりません。JavaScript を実行しない検索エンジンにも、
         全エピソードの紹介文・スポットの所在地が読めるようにするためのものです）
    2. sitemap.xml の <lastmod> を指定日に書き換える

  エピソードやスポットを追加・修正したら、公開前に1回実行してください。
  必要なもの: Python 3 と Node.js（data.js の読み込みに使用）
"""
import json, re, subprocess, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://yam4k3n.github.io/nakashibetsu-story/"
CREATOR_URL = "https://yam4k3n.github.io/Y4maguchi-K3nto/"


def load_site():
    js = (ROOT / "assets/js/data.js").read_text(encoding="utf-8")
    code = "global.window={};" + js.replace("const SITE", "window.SITE", 1) + ";process.stdout.write(JSON.stringify(window.SITE))"
    return json.loads(subprocess.check_output(["node", "-e", code]))


def absu(path):
    return BASE + path if path and not path.startswith("http") else path


def address(a):
    head = "北海道標津郡中標津町"
    adr = {"@type": "PostalAddress", "addressCountry": "JP", "addressRegion": "北海道"}
    if a.startswith(head):
        adr["addressLocality"] = "標津郡中標津町"
        adr["streetAddress"] = a[len(head):]
    else:
        adr["streetAddress"] = a
    return adr


def build(site):
    series_id = BASE + "#series"
    graph = [
        {"@type": "WebSite", "@id": BASE + "#website", "url": BASE, "name": "中標津浦島物語",
         "alternateName": ["NAKASHIBETSU URASHIMA STORY", "中標津浦島物語 公式サイト"], "inLanguage": "ja"},
        {"@type": "CreativeWorkSeries", "@id": series_id, "name": "中標津浦島物語",
         "alternateName": "NAKASHIBETSU URASHIMA STORY", "url": BASE,
         "description": "東京で約10年を過ごした主人公が、故郷・北海道中標津町へ帰郷。変わった場所、変わらない風景、新しい出会いから今の中標津を見つけ直すショート映像シリーズ。",
         "inLanguage": "ja", "genre": "ショート映像シリーズ",
         "locationCreated": {"@type": "Place", "name": "北海道中標津町",
                             "address": {"@type": "PostalAddress", "addressCountry": "JP", "addressRegion": "北海道", "addressLocality": "標津郡中標津町"}},
         "creator": {"@type": "Person", "name": "山口健斗", "url": CREATOR_URL},
         "sameAs": [u for u in (site["links"].get("tiktok"), site["links"].get("instagram")) if u]},
    ]
    eps = []
    for i, e in enumerate(site["episodes"], 1):
        node = {"@type": "Episode", "@id": BASE + "#" + e["id"], "url": BASE + "#" + e["id"],
                "name": e["title"], "alternateName": e.get("titleEn") or None,
                "description": (e.get("copy") or "") + " " + (e.get("lead") or "").replace("\n", ""),
                "inLanguage": "ja", "partOfSeries": {"@id": series_id},
                "image": absu(e.get("image")) or None,
                "sameAs": [u for u in (e.get("tiktok"), e.get("instagram")) if u] or None,
                "contentLocation": [{"@id": BASE + "#spot-" + pid} for pid in e.get("places", [])] or None}
        if e.get("special"):
            node["genre"] = "番外編（SPECIAL EPISODE）"
            if e.get("related"):
                node["isRelatedTo"] = [{"@id": BASE + "#" + r} for r in e["related"]]
        else:
            node["episodeNumber"] = str(int(e["no"]))
        eps.append({"@type": "ListItem", "position": i, "item": {k: v for k, v in node.items() if v is not None}})
    graph.append({"@type": "ItemList", "@id": BASE + "#episodes", "name": "中標津浦島物語 エピソード一覧", "numberOfItems": len(eps), "itemListElement": eps})
    spots = []
    for i, p in enumerate(site["places"], 1):
        node = {"@type": "TouristAttraction", "@id": BASE + "#spot-" + p["id"], "url": BASE + "#spot-" + p["id"],
                "name": p["name"], "alternateName": p.get("nameEn") or None,
                "description": (p.get("desc") or "").replace("\n", ""),
                "image": absu(p.get("image")) or None,
                "address": address(p["address"]) if p.get("address") else None,
                "sameAs": [u for u in (p.get("official"), p.get("sns")) if u] or None}
        spots.append({"@type": "ListItem", "position": i, "item": {k: v for k, v in node.items() if v is not None}})
    graph.append({"@type": "ItemList", "@id": BASE + "#places", "name": "中標津浦島物語 登場スポット（北海道中標津町）", "numberOfItems": len(spots), "itemListElement": spots})
    return {"@context": "https://schema.org", "@graph": graph}


def main():
    day = sys.argv[1] if len(sys.argv) > 1 else datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
    datetime.date.fromisoformat(day)
    site = load_site()
    ld = json.dumps(build(site), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    idx = ROOT / "index.html"
    html = idx.read_text(encoding="utf-8")
    block = f'<!-- SEO:JSON-LD（tools/build_seo.py で data.js から自動生成。手で編集しないでください） -->\n<script type="application/ld+json">{ld}</script>\n<!-- /SEO:JSON-LD -->'
    pat = re.compile(r"<!-- SEO:JSON-LD.*?<!-- /SEO:JSON-LD -->", re.S)
    if pat.search(html):
        html = pat.sub(lambda m: block, html, count=1)
    else:  # 初回：既存の JSON-LD を置き換え
        old = re.compile(r'<script type="application/ld\+json">.*?</script>', re.S)
        assert len(old.findall(html)) == 1, "index.html の JSON-LD が見つかりません"
        html = old.sub(lambda m: block, html, count=1)
    idx.write_text(html, encoding="utf-8")
    sm = ROOT / "sitemap.xml"
    s = sm.read_text(encoding="utf-8")
    s2 = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{day}</lastmod>", s)
    assert s2.count("<url>") == 1
    sm.write_text(s2, encoding="utf-8")
    print(f"JSON-LD: エピソード {len(site['episodes'])}件・スポット {len(site['places'])}件 / sitemap.xml lastmod = {day}")


if __name__ == "__main__":
    main()
