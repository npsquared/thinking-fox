"""Join the source files into ../index.html, the one page that is the whole game.
Usage: python3 source/build.py [TEST_PAGE]   (TEST_PAGE also writes a silent-able copy with its insides on window.T)"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
read = lambda name: open(os.path.join(here, name), encoding='utf-8').read()
ORDER = ('core', 'tune', 'voice', 'kit', 'sprites', 'land', 'levels', 'play', 'guide', 'draw', 'wear', 'trail', 'tale', 'chapters', 'gui', 'ui')  # kit, sprites and land must come before levels

HOOK = "window.T={findWay,wayTo,wishAt,toWorld,fingerDown,fingerMove,fingerUp,get goal(){return goal},get finger(){return finger},resize,paintTale,crisp,isleArt,P,cam,keys,save,tick,frame,makeQ,placeFox,at,paw,pawDoes,logAt,laidSum,dry,nextStop,showHint,startLevel,score,tuneUp,strike,STEP,say,CLIPS,TALE,ENDING,CHAPTERS,storySoFar,enterLevel,finish,WEAR,LEVELS,openTale,turnPage,readAloud,get talking(){return talking},openTrail,layTrail,STOPS,get walk(){return walk},canFill,canFinish,spare,isleOf,atDock,total,get M(){return M},get ISLES(){return ISLES},get L(){return L},get mode(){return mode},get active(){return active}};"
page = read('head.html') + ''.join(read(name + '.js') for name in ORDER) + '</script>\n</body>\n</html>\n'
page = page.replace('/*VOICES*/', read('voices.json'))
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8').write(page)

if len(sys.argv) > 1:
    page = page.replace('async function say(text) {', 'async function say(text) { (window.SAID ||= new Set()).add(text); if (window.QUIET) return;')
    page = page.replace('requestAnimationFrame(loop);\n})();', 'requestAnimationFrame(loop);\n' + HOOK + '\n})();')
    open(sys.argv[1], 'w', encoding='utf-8').write(page)
