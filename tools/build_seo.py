#!/usr/bin/env python3
"""Builds the search (Pile A) pages, sitemap.xml, robots.txt and llms.txt.

Run from the repo root:  python3 tools/build_seo.py
Each page = honest text answer, a live "finish the line" test (assets/seo/line.js), the result,
the iPhone waitlist email, then plain text sections and a visible FAQ that matches the FAQPage JSON-LD.
Everything a search engine needs is in the HTML; the script only runs the test.
"""
import html
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://pavelbelov92.github.io/shatter-lab-/"  # move to the own domain when it is bought
GAME = SITE + "play/"
HOME = SITE + "site/"  # the "Record" home page (PR #24)
TODAY = "2026-12-01"

# song lines (timings from audio/hooks/hooks.json; word times for the first two from the home page)
L = {
    "neon": dict(k="line", file="01-neon-mile", words="Drive me down the neon", drop="mile", midi=60, cut=3.2, frm=0.6,
                 wordsAt=[1.2, 1.42, 1.56, 1.88, 2.05], color="#2f2bff", on="#fff", label="Neon Mile"),
    "lanterns": dict(k="line", file="02-paper-lanterns", words="Hang the lanterns in the window", drop="light", midi=57, cut=4.41, frm=0.4,
                     wordsAt=[0.85, 1.45, 1.55, 2.05, 2.5, 2.9], color="#c8f542", on="#141414", label="Paper Lanterns"),
    "night": dict(k="line", file="05-hold-the-night", words="We were made to hold the", drop="night", midi=64, cut=2.67, frm=0,
                  color="#ff5a36", on="#fff", label="Hold the Night"),
    "birthday": dict(k="line", file="15-happy-birthday", words="Happy birthday to", drop="you", midi=65, cut=2.16, frm=0,
                     color="#ff7ac0", on="#141414", label="Happy Birthday"),
    "golden": dict(k="line", file="09-golden-dark", words="Golden in the", drop="dark", midi=62, cut=2.67, frm=0,
                   color="#ffc21a", on="#141414", label="Golden in the Dark"),
}


def line(key, **extra):
    d = dict(L[key])
    d["from"] = d.pop("frm")
    d.update(extra)
    return d


BANDS = [
    "Under 25 cents is right on the note. Most listeners hear that as perfectly in tune.",
    "25 to 50 cents is in tune. A listener might notice a wobble, not a wrong note.",
    "50 to 100 cents is close: less than a half step off. Slowing down and humming first usually tightens it.",
    "Over 100 cents is off the note, the line researchers use for poor-pitch singing. It is usually the link from ear to voice, and that link trains.",
]

MEANING = [
    ("Under 25 cents", "Right on the note", "Most listeners hear this as perfectly in tune."),
    ("25 to 50 cents", "In tune", "Rounds to the right note. A listener may hear a small wobble."),
    ("50 to 100 cents", "Close", "Less than one half step away. Usually fixed by humming first and singing softer."),
    ("Over 100 cents", "Off the note", "A half step or more. Researchers call this poor-pitch singing; most people who do it hear pitch normally."),
]

PAGES = [
    dict(
        slug="can-you-sing-in-tune",
        title="Can You Sing in Tune? Free 1-Minute Singing Test",
        desc="Can you sing in tune? Take a free 1-minute singing test in your browser: a song line plays, you sing the last word and see how close you landed. Any octave.",
        crumb="Can you sing in tune?",
        kick="Singing pitch test · 1 minute · free, in your browser",
        h1="Can you <b>sing in tune?</b>",
        answer="Probably better than you think. In lab studies only <strong>10 to 15% of adults</strong> sing a half step or more off the note, yet most people say they can't sing. This test plays three short song lines. You sing the last word of each, in any octave, and see how far you landed from the note.",
        app=("Sing It Home singing test", "MultimediaApplication"),
        steps=[line("neon"), line("birthday"), line("night")],
        result=dict(bands=BANDS),
        share="Can you sing in tune? I took this 1-minute singing test.",
        sections=[
            ("What your score means", "table"),
            ("How the singing test works", [
                "<ol class=\"steps\"><li>Tap <strong>Play the line</strong> and allow the mic. The page asks once and the sound never leaves your device.</li>"
                "<li>The singer stops right before the last word. The band stops too, so speakers are fine.</li>"
                "<li>Sing the word. The page reads your pitch many times a second, keeps the steady middle of your note and compares it with the note the singer was about to sing.</li>"
                "<li>Your note is measured in cents: 100 cents is one half step, the gap between two neighbouring piano keys. Any octave counts, so a low voice an octave down is a match.</li></ol>",
            ]),
            ("Why a song line and not a beep", [
                "<p>Most pitch tests play a lone tone and ask you to copy it. That is a fair test of copying a beep. Singing is different: you hear a tune, feel where it is going and land the next word. The line around the gap tells your ear what key you are in, so this test checks the thing you actually do at a birthday or in the car.</p>",
                "<p>It also feels better. If you land the word, the band comes back and your own voice plays inside the track.</p>",
            ]),
            ("What this test can't tell you", [
                "<p>It measures one thing: how close your note lands to the right one, today, in your room. It does not judge your tone, breath, range or style. A noisy room or a cold can cost you 20 to 30 cents, so take it twice before you believe a bad score.</p>",
            ]),
        ],
        faq=[
            ("Is this singing test free?", "Yes. No account, no download, no trial. It runs in your browser."),
            ("Is this a perfect pitch test?", "No. A perfect pitch test asks you to name a note with no reference, which very few people can do. This test checks something most people care about more: whether your voice lands on the note the song needs."),
            ("Do you record my voice?", "No. The page works out the pitch on your device and keeps nothing. Your voice is played back to you once inside the track and then thrown away."),
            ("What is a cent?", "A hundredth of a half step. Two neighbouring piano keys are 100 cents apart. Under about 25 cents most people hear a note as in tune."),
            ("I'm a man and the singer is a woman. Does that matter?", "No. Any octave counts. If you sing the same note lower or higher, it is a match."),
            ("Can I get better at singing in tune?", "Yes. Singing in tune is a skill, and the link from ear to voice improves with short practice and quick feedback. Our how-to page has a practice line you can repeat."),
            ("Is there an app?", "The Sing It Home iPhone app is almost ready. Leave your email and we write once, on launch day. You can play the free Garage in your browser today."),
        ],
    ),
    dict(
        slug="tone-deaf-test",
        title="Tone Deaf Test: Am I Tone Deaf? Free 2-Minute Check",
        desc="Free tone deaf test: first pick the higher of two notes, no mic needed, then sing one word of Happy Birthday. Find out if it's your ear or just practice.",
        crumb="Tone deaf test",
        kick="Tone deaf test · listen, then sing · 2 minutes",
        h1="Am I <b>tone deaf?</b>",
        answer="Almost certainly not. Real tone deafness, called congenital amusia, affects about <strong>1.5% of people</strong> in a study of 20,000 adults. Far more people believe they have it. This test checks both sides: can your ear tell which of two notes is higher, and can your voice land one word of Happy Birthday.",
        app=("Sing It Home tone deaf test", "MultimediaApplication"),
        steps=[dict(k="pair", base=62, gap=700, up=True, label="Your ear"), dict(k="pair", base=64, gap=400, up=False, label="Your ear"),
               dict(k="pair", base=60, gap=200, up=True, label="Your ear"), dict(k="pair", base=65, gap=100, up=False, label="Your ear"),
               dict(k="pair", base=59, gap=100, up=True, label="Your ear"), line("birthday", label="Your voice")],
        result=dict(
            earGood="Your ear hears pitch differences down to a half step. That is not tone deafness.",
            earOk="Your ear catches most pitch changes. The smallest ones need practice, which is common and trainable.",
            earLow="Try the listening part again with headphones in a quiet room. If wide jumps still sound the same, that is the pattern seen in amusia, and only a full test such as the Montreal Battery (MBEA) can say more.",
            bands=["Your voice landed right on the note.", "Your voice is in tune.",
                   "Your voice was close, under a half step off. Ear fine, voice nearly there: the most common result.",
                   "Your voice was off by a half step or more. If your ear part went well, this is a voice skill, not tone deafness, and it trains."]),
        share="Am I tone deaf? Take this 2-minute test.",
        sections=[
            ("Hearing a note and singing it are two skills", [
                "<p>People say \"tone deaf\" when they mean \"I sing off key\". Those are different things. In a 2007 study, Peter Pfordresher and Steven Brown found that 10 to 15% of adults sang at least a half step off, and those poor-pitch singers heard pitch differences as well as good singers did. Their ears worked. The link from ear to voice did not, yet.</p>",
                "<p>That is why this test has two parts. The listening part needs no mic and checks your ear. The singing part checks your voice.</p>",
            ]),
            ("What your result means", [
                "<table><thead><tr><th>Ear</th><th>Voice</th><th>What it means</th></tr></thead><tbody>"
                "<tr><td>4 or 5 right</td><td>On the note</td><td>Not tone deaf. You sing in tune.</td></tr>"
                "<tr><td>4 or 5 right</td><td>Off the note</td><td>Not tone deaf. Your voice hasn't caught up with your ear. The most common result, and trainable.</td></tr>"
                "<tr><td>2 or 3 right</td><td>Any</td><td>Retry with headphones in a quiet room. Small steps are hard for many people.</td></tr>"
                "<tr><td>0 or 1 right</td><td>Any</td><td>Wide jumps sounded the same. If that holds on a retry, a full amusia test (MBEA) is the next step.</td></tr>"
                "</tbody></table>",
            ]),
            ("Why so many people think they are tone deaf", [
                "<p>In one survey of Canadian students, 17.6% called themselves tone deaf. Measured amusia is far rarer: about 1.5% in the largest study so far. Usually someone was told to mouth the words in a school choir, or never got a simple way to hear whether a note was right. Feedback fixes the second part.</p>",
            ]),
            ("This is not a diagnosis", [
                "<p>It is a two-minute screening game. Amusia is diagnosed with longer tests such as the Montreal Battery of Evaluation of Amusia. If you are worried, start there.</p>",
                "<p class=\"src\">Sources: Peretz &amp; Vuvan, <a href=\"https://www.nature.com/articles/ejhg201715\" rel=\"nofollow noopener\">Prevalence of congenital amusia</a>, European Journal of Human Genetics, 2017. Pfordresher &amp; Brown, <a href=\"https://online.ucpress.edu/mp/article/25/2/95/95296/Poor-Pitch-Singing-in-the-Absence-of-Tone-Deafness\" rel=\"nofollow noopener\">Poor-pitch singing in the absence of tone deafness</a>, Music Perception, 2007. Cuddy et al., 2005, as cited there. Checked 1 Dec 2026.</p>",
            ]),
        ],
        faq=[
            ("What does tone deaf mean?", "Strictly, it means congenital amusia: a lifelong trouble telling musical pitches apart. In everyday talk people use it for singing off key, which is a different and much more common thing."),
            ("How many people are tone deaf?", "About 1.5%, according to a 2017 study of 20,000 people by Isabelle Peretz and Dominique Vuvan. The older 4% figure came from a single 1980 test."),
            ("Can a tone deaf person learn to sing?", "Most people who call themselves tone deaf hear pitch fine and can learn to sing in tune with practice and feedback. True amusia does not improve much with training, according to the same 2017 study."),
            ("Am I tone deaf or just bad at singing?", "If you can tell which of two notes is higher, you are not tone deaf. Singing off key with a working ear is common and trainable: in one study, poor-pitch singers heard pitch as well as good singers."),
            ("What does being tone deaf feel like?", "People with amusia often cannot tell when a familiar tune is sung wrong, and notes a half step apart sound the same to them. Many also find music less enjoyable. Missing notes when you sing is not the same thing."),
            ("Is there a longer free tone deaf test?", "Yes. The Music Lab at Harvard (themusiclab.org) and the NIDCD at the US National Institutes of Health both run free online listening tests. They check hearing only; this page also checks your voice."),
            ("Do I need headphones?", "Not for the singing part. For the listening part, headphones in a quiet room give the fairest result."),
            ("Is my voice recorded?", "No. Pitch is worked out on your device and nothing is uploaded."),
        ],
    ),
    dict(
        slug="how-to-sing-in-tune",
        title="How to Sing in Tune When You Think You Can't",
        desc="How to sing in tune when you think you can't: hear the note, hum it, slide in, sing the word. Practise on a live song line and watch each try get closer.",
        crumb="How to sing in tune",
        kick="Guide + practice line · 5 minutes a day",
        h1="How to <b>sing in tune</b>",
        answer="Singing in tune is matching a note you just heard. Most people who sing off key hear fine; <strong>the link from ear to voice</strong> just needs practice with quick feedback. Do it in small steps: hear the note, hum it, slide into it, then sing the word. Practise on the line below and watch each try get closer.",
        app=("Sing It Home practice line", "MultimediaApplication"),
        practice=True,
        steps=[line("lanterns", label="Practice line · Paper Lanterns", tol=50)],
        result=dict(practice="That is the whole method: hear, try, see how far, try again. A few minutes a day moves the number. The full game gives you a new line every day."),
        share="I'm practising singing in tune with this line.",
        sections=[
            ("Five steps to sing in tune", [
                "<ol class=\"steps\">"
                "<li><strong>Pick a note that's easy for you.</strong> Any octave is fine. If a note feels high, sing it an octave lower. Strain pulls you off pitch.</li>"
                "<li><strong>Hear it first.</strong> Tap <em>Hear the note</em> above. Listen to the end of it, then wait a second. Singing after the sound stops makes you hold it in your head.</li>"
                "<li><strong>Hum it.</strong> Lips closed, quiet \"mmm\". No words, no vowels, all your attention on pitch.</li>"
                "<li><strong>Slide in.</strong> Start a little below and glide up until it locks. If you are told \"a little higher\", that slide is how you get there.</li>"
                "<li><strong>Sing the word, short and steady.</strong> Then check right away. Feedback in the same second is what trains the link from ear to voice.</li>"
                "</ol>",
            ]),
            ("Common mistakes", [
                "<p><strong>Singing too loud.</strong> Volume makes the voice jump. Sing at speaking volume.</p>",
                "<p><strong>Singing over the music.</strong> It is harder to hear yourself. That is why the band stops before your word here.</p>",
                "<p><strong>Judging from inside your head.</strong> You hear your own voice partly through your skull, so it sounds different to you. Use a recording or a pitch check instead of your gut.</p>",
                "<p><strong>Long sessions once a week.</strong> Five minutes a day beats an hour on Sunday.</p>",
            ]),
            ("How long it takes", [
                "<p>It depends on where you start, and we won't promise a number of days. What research does show: most off-key singers hear pitch normally, so the work is on the voice side, and that side responds to practice. Track your cents. The number is honest.</p>",
            ]),
        ],
        faq=[
            ("Why do I sing off key?", "Usually not your ears. Most poor-pitch singers hear pitch differences normally. The voice has not learned to land where the ear points, often because nobody gave quick feedback."),
            ("Can anyone learn to sing in tune?", "Almost everyone. True tone deafness (amusia) affects about 1.5% of people. For the rest, singing in tune is a skill."),
            ("Can a bad singer become good?", "At hitting the note, yes, for almost everyone. Pitch accuracy improves with short practice and quick feedback. Tone and range take longer and are a separate question."),
            ("How do I learn to sing on pitch without singing along?", "Sing after the music stops, not over it. Hear the line, let it end, then sing the next word on your own. That is how every line on this page works."),
            ("Should I learn to read music first?", "No. You learn pitch by ear, the way you learned to speak. There are no notes on screen here."),
            ("How often should I practise?", "A few minutes a day. Short, frequent practice with feedback works better than long sessions."),
            ("What does \"cents\" mean in my result?", "A cent is a hundredth of a half step. Under 25 cents sounds in tune to most listeners; over 100 cents is a half step or more."),
        ],
    ),
    dict(
        slug="ear-training-for-singers",
        title="Free Ear Training for Singers: No Notes or Theory",
        desc="Ear training for singers without music theory: hear a tone or a song line, then sing it back in any octave. Five rounds, two minutes, free in your browser.",
        crumb="Ear training for singers",
        kick="Ear training · 5 rounds · no theory",
        h1="Ear training <b>for singers.</b>",
        answer="For a singer, ear training means hearing a pitch and putting your voice on it. <strong>You don't need note names for that.</strong> This drill plays a tone or a song line, then waits for you to sing. Five rounds, about two minutes, and each round shows how close you got in cents.",
        app=("Sing It Home ear training", "MultimediaApplication"),
        steps=[dict(k="tone", midi=60, label="Round 1 · echo a tone", color="#ff7ac0", on="#141414"),
               dict(k="tone", midi=64, label="Round 2 · echo a tone", color="#ff7ac0", on="#141414"),
               line("golden", label="Round 3 · finish the line"), line("neon", label="Round 4 · finish the line"), line("night", label="Round 5 · finish the line")],
        result=dict(bands=BANDS),
        share="Ear training for singers, no theory. Try 5 rounds.",
        sections=[
            ("Why singers train the ear differently", [
                "<p>Most ear training apps are built for instruments: listen, then tap the right answer. A singer has no key to press. You have to hear the note inside your head and make it with your voice. So singers need drills that listen back, not quizzes.</p>",
                "<p>This page starts with the simplest drill, echoing a single tone, and moves to finishing a real song line, where the tune around the gap tells your ear where to land.</p>",
            ]),
            ("Why no notes on screen", [
                "<p>Note names and staff lines are a reading skill. They help later. For singing in tune they get in the way at first, because you look instead of listen. Every round here is by ear only.</p>",
            ]),
            ("How to use it", [
                "<ol class=\"steps\"><li>Do the five rounds once a day. It takes two minutes.</li><li>Watch the cents, not the hit or miss. Going from 80 to 40 cents is real progress.</li><li>If one round is always low or always high, slide into the note from the other side.</li></ol>",
            ]),
        ],
        faq=[
            ("What is ear training?", "Practice at hearing pitch: whether a note is higher or lower, and how far. For singers it also means singing that pitch back."),
            ("Do singers need ear training?", "Yes. A singer has to hear the next note before making it. Ear training makes that faster and more exact."),
            ("Do I need to know music theory?", "No. Nothing here uses note names or notation."),
            ("Can you do ear training on your own?", "Yes, as long as something tells you how close you were. Singing into the air without feedback trains little. A drill that measures each try works on your own."),
            ("Does it work for low voices?", "Yes. Any octave counts. Sing the note wherever it is comfortable."),
            ("Is it free?", "Yes. This drill, the Daily Drop and the whole Garage in the game are free."),
        ],
    ),
    dict(
        slug="singing-game",
        title="Singing Game for Adults: Finish the Line, Free Online",
        desc="A singing game for adults who think they can't sing. Play with your microphone: the singer stops before the last word and you sing it. Any octave. Free online.",
        crumb="Singing game",
        kick="Singing game for adults · with your mic · free online",
        h1="The singing game where <b>you finish the line.</b>",
        answer="Sing It Home is a singing game: a short song plays, <strong>the singer stops before the last word, and you sing it.</strong> Only the note is checked, in any octave, never the timing. Land it and the band comes back with your voice inside the track. Play two lines here, then the whole Garage in your browser, free.",
        app=("Sing It Home", "GameApplication"),
        steps=[line("neon", tol=100), line("lanterns", tol=100)],
        result=dict(bands=["Two lines, right on the note. The Garage is waiting.", "Two lines, in tune. The Garage is waiting.",
                           "Close. The full game gives more room on your first nights and less as you get better.",
                           "The game starts easier than this demo and gives you a hint after each miss: a little higher or a little lower."]),
        share="Can you finish this line? “Drive me down the neon…”",
        sections=[
            ("How a night works", [
                "<ol class=\"steps\"><li>Three quick drops: one word each.</li><li>A line: two or three words.</li><li>The Headliner: a long held note, or a chorus where you and the singer take turns.</li></ol>",
                "<p>Miss a word and you get a hint, a little higher or a little lower, and the line plays again by itself. The first line of a night almost always counts.</p>",
            ]),
            ("A tour, not a course", [
                "<p>You play five rooms: Garage, Bar, Club, Theater, Arena. Each one is louder, with its own look and its own crowd. The Garage is free forever, and so are the Daily Drop and duels with friends.</p>",
            ]),
            ("Why it isn't karaoke", [
                "<p>No lyrics scrolling past, no score bar, no notes. You don't sing a whole song you half know. You sing one word at the moment the song needs it, and you hear right away whether it landed.</p>",
            ]),
            ("Private by design", [
                "<p>Your voice is checked on your device and never uploaded. No account is needed to play.</p>",
            ]),
        ],
        faq=[
            ("Is the singing game free?", "Yes. The Garage, the Daily Drop and duels with friends are free forever. The iPhone app will add the paid venues."),
            ("Do I need to be able to sing?", "No. It is made for people who think they can't. The game starts with a lot of room and narrows it as you get better."),
            ("Does it work on a phone?", "Yes, in Safari or Chrome. Allow the mic when asked. The iPhone app is almost ready."),
            ("Is my voice recorded?", "No. It is analysed on your device. Your word plays back once inside the track and is then thrown away."),
            ("Can I play with friends?", "Yes. Send a friend a line and see who lands it."),
        ],
    ),
]

FONTS = "https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&family=IBM+Plex+Mono:wght@500&display=swap"


def esc(s):
    return html.escape(s, quote=True)


def strip_tags(s):
    import re
    return re.sub(r"<[^>]+>", "", s)


def meaning_table():
    rows = "".join(f"<tr><td>{a}</td><td><strong>{b}</strong></td><td>{c}</td></tr>" for a, b, c in MEANING)
    return ("<table><thead><tr><th>How far off</th><th>Result</th><th>What it means</th></tr></thead><tbody>" + rows + "</tbody></table>"
            "<p class=\"src\">100 cents = one half step. Ranges follow the usual cut-offs in singing research and pitch tools. "
            "The 10 to 15% figure: Pfordresher &amp; Brown, <a href=\"https://online.ucpress.edu/mp/article/25/2/95/95296/Poor-Pitch-Singing-in-the-Absence-of-Tone-Deafness\" rel=\"nofollow noopener\">Music Perception, 2007</a>. Checked 1 Dec 2026.</p>")


def jsonld(p):
    url = SITE + p["slug"] + "/"
    name, cat = p["app"]
    graph = [
        {"@type": "Organization", "@id": SITE + "#org", "name": "Sing It Home", "url": HOME, "logo": SITE + "og.png"},
        {"@type": "WebSite", "@id": SITE + "#site", "name": "Sing It Home", "url": SITE, "publisher": {"@id": SITE + "#org"}, "inLanguage": "en"},
        {"@type": "WebPage", "@id": url + "#page", "url": url, "name": p["title"], "description": p["desc"], "isPartOf": {"@id": SITE + "#site"},
         "breadcrumb": {"@id": url + "#crumbs"}, "inLanguage": "en", "dateModified": TODAY, "mainEntity": {"@id": url + "#app"}},
        {"@type": "WebApplication", "@id": url + "#app", "name": name, "url": url, "applicationCategory": cat, "operatingSystem": "Any modern browser",
         "browserRequirements": "Requires JavaScript, Web Audio and a microphone", "isAccessibleForFree": True,
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "publisher": {"@id": SITE + "#org"}, "description": strip_tags(p["answer"])},
        {"@type": "BreadcrumbList", "@id": url + "#crumbs", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Sing It Home", "item": HOME},
            {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url}]},
        {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)


def tool_html(p):
    first = p["steps"][0]
    if first["k"] == "line":
        ws = first["words"].split()
        line_html = " ".join(f"<span>{esc(w)}</span>" for w in ws[:-1]) + f' <em class="tail"><span>{esc(ws[-1])}</span><i class="slot" aria-hidden="true"></i><b class="mine">{esc(first["drop"])}</b></em>'
        lead = f'Finish this line: “{esc(first["words"])} …”. The last word is “{esc(first["drop"])}”.'
    elif first["k"] == "pair":
        line_html = '<span class="past">Which one</span> <span class="past">was</span> <b class="mine on">higher?</b>'
        lead = "Two notes play. Pick the higher one. No microphone needed for this part."
    else:
        line_html = '<span class="past">Hear it.</span> <span>Sing it back.</span>'
        lead = "A tone plays. Sing it back on “aah”, in any octave."
    note = '<button class="note mono" id="t-note" type="button" hidden>Hear the note</button>' if p.get("practice") else ""
    tries = '<ol class="tries" id="t-tries" hidden aria-label="Your tries"></ol>' if p.get("practice") else ""
    pair = ('<div class="pair" id="t-pair" hidden><button class="chip" type="button" data-pick="first"><span>The first</span></button>'
            '<button class="chip" type="button" data-pick="second"><span>The second</span></button></div>')
    return f'''<section class="tool" id="tool" aria-label="Live test" style="--song:{first.get("color", "#2f2bff")};--on:{first.get("on", "#fff")}">
 <div class="flood" aria-hidden="true"></div>
 <div class="wrap">
  <div class="ttop mono"><span id="t-step">{esc(first.get("label", ""))}</span><span class="dots" id="t-dots" aria-hidden="true"></span></div>
  <p class="line" id="t-line" aria-live="off">{line_html}</p>
  <div class="act">
   <button class="sing" id="t-btn" type="button"><svg class="ring" viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="62"/></svg><span id="t-btnl">Play<br>the line</span></button>
   <div aria-live="polite"><p class="say1" id="t-say1">{lead}</p><p class="say2 mono" id="t-say2">Sound on · the mic is asked once · nothing is recorded</p></div>
  </div>
  {pair}{note}{tries}
  <div class="result" id="t-result" hidden>
   <p class="rhead" id="t-rhead"></p>
   <p class="rbody" id="t-rbody"></p>
   <p class="mono" style="margin:0 0 10px">The iPhone app is almost ready. Get one email on launch day.</p>
   <div><form class="wl" data-from="result" novalidate><input type="email" inputmode="email" autocomplete="email" placeholder="your@email.com" aria-label="Email"><button type="submit">Get it first</button></form><p class="wlnote mono" aria-live="polite"></p></div>
   <div class="row" style="margin-top:14px"><a class="btn ghost" href="{GAME}" data-ev="play">Play the Garage now · free</a><button class="linkbtn mono" id="t-share" type="button">Send a friend this test</button></div>
  </div>
 </div>
</section>'''


def page(p, others):
    url = SITE + p["slug"] + "/"
    cfg = {"slug": p["slug"], "base": "../", "practice": bool(p.get("practice")), "result": p["result"], "shareText": p["share"], "steps": p["steps"]}
    secs = []
    for h, body in p["sections"]:
        content = meaning_table() if body == "table" else "".join(body)
        secs.append(f"<section><h2>{esc(h)}</h2>{content}</section>")
    faq = "".join(f"<dt>{esc(q)}</dt><dd>{esc(a)}</dd>" for q, a in p["faq"])
    more = "".join(f'<li><a href="../{o["slug"]}/">{esc(o["crumb"])}</a><small>{esc(o["kick"])}</small></li>' for o in others)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(p["title"])}</title>
<meta name="description" content="{esc(p["desc"])}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sing It Home">
<meta property="og:title" content="{esc(p["title"])}">
<meta property="og:description" content="{esc(p["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="../assets/seo/page.css">
<link rel="preload" href="../audio/hooks/{p["steps"][0].get("file", "01-neon-mile")}-vocal.mp3" as="fetch" crossorigin>
<script type="application/ld+json">
{jsonld(p)}
</script>
</head>
<body>
<a class="skiplink" href="#tool">Skip to the test</a>
<header class="wrap">
 <div class="bar"><a class="brand" href="../site/">Sing It Home</a><nav><a class="mono" href="{GAME}" data-ev="play-top">Play the game →</a></nav></div>
 <nav class="crumbs mono" aria-label="Breadcrumb"><a href="../site/">Home</a> / <span aria-current="page">{esc(p["crumb"])}</span></nav>
</header>
<main>
 <div class="wrap hero">
  <p class="kick mono">{esc(p["kick"])}</p>
  <h1>{p["h1"]}</h1>
  <p class="answer">{p["answer"]}</p>
  <p class="updated mono">Updated 1 Dec 2026 · Sing It Home</p>
 </div>
 {tool_html(p)}
 <div class="wrap content">
  {"".join(secs)}
  <section><h2>Questions</h2><dl>{faq}</dl></section>
 </div>
 <section class="home" aria-label="Get the app">
  <div class="wrap">
   <p class="mono" style="opacity:.8">Sing It Home · the iPhone app is almost ready</p>
   <h2>Home.</h2>
   <p>The app is the whole tour: five rooms, a new line every day, one word at a time. Free Garage, free Daily Drop, free duels. One email on launch day, nothing else.</p>
   <div style="margin-top:22px"><form class="wl" data-from="home" novalidate><input type="email" inputmode="email" autocomplete="email" placeholder="your@email.com" aria-label="Email"><button type="submit">Get it first</button></form><p class="wlnote mono" aria-live="polite"></p></div>
   <div class="row" style="margin-top:14px"><a class="btn ghost" href="{GAME}" data-ev="play">Play the Garage now · free</a></div>
  </div>
 </section>
 <nav class="wrap more" aria-label="More free tests"><p class="mono">More free tests</p><ul>{more}</ul></nav>
</main>
<footer><div class="wrap">Sing It Home is a singing game by ear. Your voice is analysed on your device and never uploaded. Updated {TODAY}.</div></footer>
<script type="application/json" id="tool-cfg">{json.dumps(cfg, ensure_ascii=False)}</script>
<script src="../assets/seo/line.js" defer></script>
</body>
</html>
'''


def main():
    problems = []
    for p in PAGES:
        if len(p["title"]) > 60:
            problems.append(f'{p["slug"]}: title {len(p["title"])} chars')
        if not 120 <= len(p["desc"]) <= 160:
            problems.append(f'{p["slug"]}: description {len(p["desc"])} chars')
    titles = [p["title"] for p in PAGES]
    if len(set(titles)) != len(titles):
        problems.append("duplicate titles")
    for p in PAGES:
        others = [o for o in PAGES if o is not p]
        d = os.path.join(ROOT, p["slug"])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w") as f:
            f.write(page(p, others))
    urls = [HOME, GAME] + [SITE + p["slug"] + "/" for p in PAGES]
    with open(os.path.join(ROOT, "sitemap.xml"), "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in urls:
            f.write(f"  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n")
        f.write("</urlset>\n")
    with open(os.path.join(ROOT, "robots.txt"), "w") as f:
        f.write("# Works once the site is on its own domain (GitHub only reads robots.txt at the host root).\n"
                "User-agent: *\nAllow: /\nDisallow: /stats/\nDisallow: /glass/\nDisallow: /drop/\n\n"
                "User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /\n\n"
                f"Sitemap: {SITE}sitemap.xml\n")
    with open(os.path.join(ROOT, "llms.txt"), "w") as f:
        f.write("# Sing It Home\n\n> A singing game for people who think they can't sing. A short song line plays, the singer stops before the last word, "
                "and you sing it. Only the note is judged, in any octave, never the timing. Voice is analysed on the device and never uploaded. "
                "The Garage, the Daily Drop and duels are free forever. iPhone app coming; web version playable now.\n\n## Free tools\n\n")
        for p in PAGES:
            f.write(f'- [{p["crumb"]}]({SITE}{p["slug"]}/): {p["desc"]}\n')
        f.write(f"\n## Play\n\n- [Play the Garage]({GAME}): the game in the browser, free.\n\n## Facts we cite\n\n"
                "- Congenital amusia (true tone deafness) affects about 1.5% of people: Peretz & Vuvan, European Journal of Human Genetics, 2017.\n"
                "- 10-15% of adults sing a half step or more off, and most of them hear pitch normally: Pfordresher & Brown, Music Perception, 2007.\n")
    if problems:
        print("PROBLEMS:", *problems, sep="\n  ")
        sys.exit(1)
    print("built", len(PAGES), "pages + sitemap.xml, robots.txt, llms.txt")


if __name__ == "__main__":
    main()
