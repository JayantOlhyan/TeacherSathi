"""Print a reproducible inventory. File checks cannot certify academic correctness."""
import csv
import json
import sys
import re
from collections import Counter, defaultdict
from curriculum import APP, catalogue, pack_name
from seed import slug, video_mappings


def inventory(writer=None):
    routes = json.loads((APP / 'src/lib/teaching/routes.json').read_text())
    videos = video_mappings()
    if not videos:
        raise ValueError("No video mappings parsed")
    groups = defaultdict(Counter)
    if writer:
        writer.writerow(["Class", "Subject", "Route", "Title", "NCERT PDF", "MCQs", "Written", "Video ID", "Generic explanations"])
    for row in catalogue():
        grade, subject = row['grade'], row['subject']
        route = f"{slug(grade)}/{slug(subject)}/chapter-{row['chapter']}"
        name = routes.pop(route)
        if name != pack_name(row):
            raise ValueError(route)
        pack = json.loads((APP / 'src/lib/teaching/packs' / (name + '.json')).read_text())
        quiz = json.loads((APP / 'private/quizzes' / (route.replace('/', '-') + '.json')).read_text())
        generic = sum(bool(re.match(r'^(?:Please refer to NCERT|The correct answer is [A-D]\.$|सही उत्तर [A-D] है।$)',
                                    q['explanation'].strip())) for q in quiz['questions'])
        title, video_id = videos.get(route, (None, None))
        if writer:
            writer.writerow([grade, subject, route, row["title"], pack["source"]["url"],
                             len(quiz["questions"]), len(pack["questions"]),
                             video_id if title == row["title"] else "", generic])
        groups[grade, subject].update(
            chapters=1, lessons=int(bool(pack.get('lesson'))),
            diagrams=int((APP / 'private/teaching' / (name + '.svg')).is_file()),
            mcq=len(quiz['questions']), written=len(pack['questions']),
            sources=int(pack.get('source', {}).get('url', '').startswith('https://ncert.nic.in/')),
            videos=int(videos.get(route, [None])[0] == row['title']), generic=generic)
    if routes:
        raise ValueError(f'Unknown routes {list(routes)}')
    return groups


if __name__ == '__main__':
    if sys.argv[1:] == ["--chapters"]:
        inventory(csv.writer(sys.stdout, lineterminator="\n"))
        sys.exit(0)
    groups = inventory()
    print("""# TeacherSathi curriculum inventory for 2026–27

Generated from the active chapter list with `python3 -B scripts/curriculum/coverage.py`.
The [chapter inventory](curriculum-chapters.csv) lists source PDFs and YouTube IDs for each route.
Each English text has its own route. Counts cover the five subjects offered in Classes 6–10.
Sources count packs with an NCERT URL. Videos count routes with a matching curriculum title and a YouTube ID.
The [video catalogue](../src/lib/data/videoLessons.json) records the creator, channel, source title, duration and embed permission reported by YouTube on 15 December 2026. A source may change or become unavailable. The site offers direct links for all videos and embeds only where permitted.
The question audits cover [mathematics](review-maths.md), [science and social science](review-sciences.md) and [languages](review-languages.md).
Generic counts quiz explanations that only give an option letter or a standard NCERT referral.
This limited check can miss other weak explanations and incorrect answers.

| Class | Subject | Chapters | Lessons | Diagrams | MCQs | Written | Sources | Videos | Generic |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|""")
    groups['All', 'Total'] = sum(groups.values(), Counter())
    for (grade, subject), counts in sorted(groups.items(), key=lambda item: int(item[0][0].split()[-1]) if item[0][0] != "All" else 99):
        print('|', grade, '|', subject, '|', ' | '.join(str(counts[k]) for k in
              'chapters lessons diagrams mcq written sources videos generic'.split()), '|')
    print("""
## Release checks

- Confirm every assessment against the linked source and independently solve the keys. Check for repeated prompts, thin distractors and translation errors.
- Confirm video playback and edition. A matching title alone cannot establish coverage.
- Check supplementary readings and workbook exercises against the [NCERT textbooks](https://ncert.nic.in/textbook.php) and [CBSE curriculum](https://cbseacademic.nic.in/curriculum_2027.html).
- See [Classes 7–8](class7-8-alignment.md) and [Class 9](class9-alignment.md) for book and part numbering. Class 10 English preserves retired IDs 5 and 6 as gaps and uses 21–30 for poems. Class 10 Hindi adds the three [Sanchayan II](https://ncert.nic.in/textbook/pdf/jhsy1ps.pdf) readings at 15–17.
- Reconcile stored attempt history and changed titles before updating hosted records. Follow the [seed restrictions](../scripts/curriculum/README.md) and check authenticated chapter access on staging before publication.""")
