"""Exercise the local production build without signing in or writing account data."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from urllib.request import urlopen
from xml.etree import ElementTree
from zipfile import ZipFile

from curriculum import APP


def run(port):
    base = f"http://localhost:{port}/"
    folder = APP / "src/lib/teaching"
    routes = json.loads((folder / "routes.json").read_text())

    videos = json.loads((APP / "src/lib/data/videoLessons.json").read_text())

    def get(path):
        with urlopen(base + path, timeout=30) as response:
            if response.status != 200:
                raise ValueError(f"{path} returned {response.status}")
            return response.read()

    def check(item):
        route, name = item
        grade, subject, chapter = route.split("/")
        try:
            diagram = f"teaching/{name}.svg"
            ElementTree.fromstring(get(diagram))
            quiz = "quizzes/" + route.replace("/", "-") + ".json"
            if json.loads(get(quiz)) != json.loads((APP / "public" / quiz).read_text()):
                raise ValueError("stale quiz")
            slides = get(f"api/teaching/{subject}/{chapter}?grade={grade}")
            with ZipFile(BytesIO(slides)) as archive:
                if archive.testzip() or "ppt/presentation.xml" not in archive.namelist():
                    raise ValueError("invalid slide deck")
                for entry in archive.namelist():
                    if entry.endswith(".xml"):
                        ElementTree.fromstring(archive.read(entry))
            pack = json.loads((folder / "packs" / (name + ".json")).read_text())
            classroom = json.loads(get(f"api/teaching/{subject}/{chapter}?grade={grade}&format=classroom"))
            if classroom["lesson"] != pack["lesson"]:
                raise ValueError("wrong classroom lesson")
            path = "content/" + route
            for language in ("", "hi/"):
                video = videos[route]
                page = get(language + path + "/video").decode()
                if ("watch?v=" + video["videoId"] not in page or "/channel/" + video["channelId"] not in page
                        or ("<button" in page.split("<main")[-1].split("</main>")[0]) != video["embeddable"]
                        or "<details" not in page):
                    raise ValueError("missing video source, player or question")
                revision = get(language + path + "/practice?view=revision").decode()
                if diagram not in revision or pack["source"]["url"] not in revision:
                    raise ValueError(f"missing diagram or NCERT link in {language or 'en'}")
            questions = get(path + "/qa").decode()
            if any("practice-" + q["id"] not in questions for q in pack["questions"]):
                raise ValueError("incomplete Q&A")
            overview = get(path).decode()
            if any(path + suffix not in overview for suffix in ("/qa", "/practice", "/quiz", "/video")):
                raise ValueError("missing overview links")
            student = get(path + "/practice?view=worksheet").decode()
            teacher = get(path + "/practice?view=worksheet&key=1").decode()
            if "Open marking guide" not in student or "Open student copy" not in teacher:
                raise ValueError("missing worksheet controls")
        except Exception as error:
            return f"{route} {error}"

    with ThreadPoolExecutor(max_workers=4) as pool:
        errors = list(filter(None, pool.map(check, routes.items())))
    print(f"{len(routes) - len(errors)}/{len(routes)} chapters passed")
    if errors:
        raise SystemExit("\n".join(errors))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3497)
    run(parser.parse_args().port)
