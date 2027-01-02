"""Join the source files into the pages of the game: ../index.html is Maple Hollow School, the game itself;
../jungle/index.html keeps the retired Jungle Islands version; ../school/index.html sends old links to the main page.
Usage: python3 source/build.py [TEST_PAGE]   (TEST_PAGE also writes a silent-able copy with its insides on window.T)"""
import os, re, sys, shutil
here = os.path.dirname(os.path.abspath(__file__))
read = lambda name: open(os.path.join(here, name), encoding='utf-8').read()
ORDER = ('core', 'tune', 'voice', 'kit', 'sprites', 'land', 'levels', 'play', 'guide', 'draw', 'wear', 'trail', 'tale', 'chapters', 'gui', 'ui')  # kit, sprites and land must come before levels

HOOK = "window.T={findWay,wayTo,wishAt,toWorld,fingerDown,fingerMove,fingerUp,get goal(){return goal},get finger(){return finger},resize,paintTale,crisp,isleArt,P,cam,keys,save,tick,frame,makeQ,placeFox,at,paw,pawDoes,logAt,laidSum,dry,nextStop,showHint,startLevel,score,tuneUp,strike,STEP,say,CLIPS,TALE,ENDING,CHAPTERS,storySoFar,enterLevel,finish,WEAR,LEVELS,openTale,turnPage,readAloud,get talking(){return talking},openTrail,layTrail,STOPS,get walk(){return walk},canFill,canFinish,spare,isleOf,atDock,total,get M(){return M},get ISLES(){return ISLES},get L(){return L},get mode(){return mode},get active(){return active}};"
page = read('head.html') + ''.join(read(name + '.js') for name in ORDER) + '</script>\n</body>\n</html>\n'
page = page.replace('/*VOICES*/', read('voices.json'))
os.makedirs(os.path.join(here, '..', 'jungle'), exist_ok=True)
open(os.path.join(here, '..', 'jungle', 'index.html'), 'w', encoding='utf-8').write(page)

# The school, the main page since 2026-12-31: its own markup, styles and code, sharing the pixel kit, voice and music.
SCHOOL = ('core', 'tune', 'voice', 'kit', 'sprites', 'gui', 'school/base', 'school/sounds', 'school/art', 'school/kids', 'school/rooms', 'school/lessons', 'school/game', 'school/classroom', 'school/menus', 'school/names', 'school/parents', 'school/printables', 'school/story', 'school/main')
SCHOOL_HOOK = "window.T={CLIPS,newPuzzle,showCard,showMe,NAME_WORDS,NAME_ANIMALS,NAME_SKIP,freshNames,nameOf,pickName,whoPlays,P,cam,keys,save,kid,tick,frame,things,hitAt,use,toWorld,fingerDown,fingerMove,fingerUp,findWay,startLesson,showLessons,openDoor,goHall,goTitle,play,openTale,turnPage,closeTale,openParents,openCheck,askNumber,LESSONS,PROLOGUE,CHAPTER,makePuzzle,askOf,lessonIntro,solvedWords,hintWords,readAloud,paw,tileX,TILEY,STATIONS,TABLES,get want(){return want},get L(){return L},get mode(){return mode},set mode(v){mode=v},get room(){return inRoom},get tale(){return tale},get page(){return page},get amb(){return amb},get band(){return band},get sound(){return save.sound}};"
def school_page():
    head, body = read('head.html'), read('school/body.html')
    a, b, c = head.index('</style>'), head.index('<body>') + len('<body>'), head.index('<script>\n// ---------- counting')
    page = head[:a] + read('school/style.css') + head[a:b] + '\n' + body + '\n' + head[c:]
    page = re.sub(r'<meta name="claude:search"[^>]*>\n', '', page, count=1)
    page = page.replace('<title>Thinking Fox</title>', '<title>Thinking Fox: Maple Hollow School</title>\n<meta name="claude:search" content="A cosy pixel-art math game for kindergarten to grade 2. Fip the fox and classmates fix a little animal school: build cube towers to count, take away snacks at Snack Time, and hop back on a number line. Gold stars, stickers, coins and trophies, a read-aloud storyteller and a parents\' corner.">')
    return (page + ''.join(read(name + '.js') for name in SCHOOL) + '</script>\n</body>\n</html>\n').replace('/*VOICES*/', read('school/voices.json')).replace('/*ROOMSOUNDS*/{}', read('school/roomsounds.json'))
school = school_page()
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8').write(school)
def tellers(to):  # a test page needs the other storytellers beside it; the game's own copies live in ../voices/
    os.makedirs(os.path.join(to, 'voices'), exist_ok=True)
    for who in ('mix', 'sarah'):
        f = os.path.join(here, '..', 'voices', who + '.json')
        if os.path.exists(f): shutil.copyfile(f, os.path.join(to, 'voices', who + '.json'))
os.makedirs(os.path.join(here, '..', 'school'), exist_ok=True)  # the preview's address, from before the school became the main page
open(os.path.join(here, '..', 'school', 'index.html'), 'w', encoding='utf-8').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Thinking Fox</title><meta http-equiv="refresh" content="0; url=../"><link rel="canonical" href="../"></head><body><a href="../">Thinking Fox</a></body></html>\n')

if len(sys.argv) > 1:
    page = page.replace('async function say(text) {', 'async function say(text) { (window.SAID ||= new Set()).add(text); if (window.QUIET) return;')
    page = page.replace('requestAnimationFrame(loop);\n})();', 'requestAnimationFrame(loop);\n' + HOOK + '\n})();')
    open(sys.argv[1], 'w', encoding='utf-8').write(page)
    school = school.replace('async function say(text) {', 'async function say(text) { (window.SAID ||= new Set()).add(text); if (window.QUIET) return;')
    school = school.replace('requestAnimationFrame(loop);\n})();', 'requestAnimationFrame(loop);\n' + SCHOOL_HOOK + '\n})();')
    root, ext = os.path.splitext(sys.argv[1]); open(root + '-school' + ext, 'w', encoding='utf-8').write(school); tellers(os.path.dirname(os.path.abspath(sys.argv[1])))
