"""Join the source files into ../index.html, the one page that is the whole game, and ../school/index.html, the school edition.
Usage: python3 source/build.py [TEST_PAGE]   (TEST_PAGE also writes a silent-able copy with its insides on window.T)"""
import os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
read = lambda name: open(os.path.join(here, name), encoding='utf-8').read()
ORDER = ('core', 'tune', 'voice', 'kit', 'sprites', 'land', 'levels', 'play', 'guide', 'draw', 'wear', 'trail', 'tale', 'chapters', 'gui', 'ui')  # kit, sprites and land must come before levels

HOOK = "window.T={findWay,wayTo,wishAt,toWorld,fingerDown,fingerMove,fingerUp,get goal(){return goal},get finger(){return finger},resize,paintTale,crisp,isleArt,P,cam,keys,save,tick,frame,makeQ,placeFox,at,paw,pawDoes,logAt,laidSum,dry,nextStop,showHint,startLevel,score,tuneUp,strike,STEP,say,CLIPS,TALE,ENDING,CHAPTERS,storySoFar,enterLevel,finish,WEAR,LEVELS,openTale,turnPage,readAloud,get talking(){return talking},openTrail,layTrail,STOPS,get walk(){return walk},canFill,canFinish,spare,isleOf,atDock,total,get M(){return M},get ISLES(){return ISLES},get L(){return L},get mode(){return mode},get active(){return active}};"
page = read('head.html') + ''.join(read(name + '.js') for name in ORDER) + '</script>\n</body>\n</html>\n'
page = page.replace('/*VOICES*/', read('voices.json'))
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8').write(page)

# The school (the new edition, tried out on its own page while the jungle game stays live): its own markup, styles and code, sharing the pixel kit, voice and music.
SCHOOL = ('core', 'tune', 'voice', 'kit', 'sprites', 'gui', 'school/base', 'school/art', 'school/rooms', 'school/lessons', 'school/game', 'school/menus', 'school/parents', 'school/story', 'school/main')
SCHOOL_HOOK = "window.T={P,cam,keys,save,kid,tick,frame,things,hitAt,use,toWorld,fingerDown,fingerMove,fingerUp,findWay,startLesson,showLessons,openDoor,goHall,goTitle,play,openTale,turnPage,closeTale,openParents,openCheck,askNumber,LESSONS,PROLOGUE,CHAPTER,makePuzzle,askOf,lessonIntro,solvedWords,hintWords,readAloud,paw,tileX,TILEY,STATIONS,TABLES,get want(){return want},get L(){return L},get mode(){return mode},set mode(v){mode=v},get room(){return inRoom},get tale(){return tale},get page(){return page}};"
def school_page():
    head, body = read('head.html'), read('school/body.html')
    a, b, c = head.index('</style>'), head.index('<body>') + len('<body>'), head.index('<script>\n// ---------- counting')
    page = head[:a] + read('school/style.css') + head[a:b] + '\n' + body + '\n' + head[c:]
    page = re.sub(r'<meta name="claude:search"[^>]*>\n', '', page, count=1)
    page = page.replace('<title>Thinking Fox</title>', '<title>Thinking Fox: Maple Hollow School</title>\n<meta name="claude:search" content="A cosy pixel-art math game for kindergarten to grade 2. Fip the fox and classmates fix a little animal school: build cube towers to count, take away snacks at Snack Time, and hop back on a number line. Gold stars, stickers, coins and trophies, a read-aloud storyteller and a parents\' corner.">')
    return (page + ''.join(read(name + '.js') for name in SCHOOL) + '</script>\n</body>\n</html>\n').replace('/*VOICES*/', read('school/voices.json'))
school = school_page()
os.makedirs(os.path.join(here, '..', 'school'), exist_ok=True)
open(os.path.join(here, '..', 'school', 'index.html'), 'w', encoding='utf-8').write(school)

if len(sys.argv) > 1:
    page = page.replace('async function say(text) {', 'async function say(text) { (window.SAID ||= new Set()).add(text); if (window.QUIET) return;')
    page = page.replace('requestAnimationFrame(loop);\n})();', 'requestAnimationFrame(loop);\n' + HOOK + '\n})();')
    open(sys.argv[1], 'w', encoding='utf-8').write(page)
    school = school.replace('async function say(text) {', 'async function say(text) { (window.SAID ||= new Set()).add(text); if (window.QUIET) return;')
    school = school.replace('requestAnimationFrame(loop);\n})();', 'requestAnimationFrame(loop);\n' + SCHOOL_HOOK + '\n})();')
    root, ext = os.path.splitext(sys.argv[1]); open(root + '-school' + ext, 'w', encoding='utf-8').write(school)
