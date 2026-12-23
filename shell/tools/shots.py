"""Photographs the shell. uvx --with playwright python tools/shots.py <out dir> [name...]"""
import sys,os
from playwright.sync_api import sync_playwright
out=sys.argv[1]; only=sys.argv[2:]; os.makedirs(out,exist_ok=True); U='http://localhost:4720/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    def page(w=1440,h=900,touch=False):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch); g=c.new_page(); g.errs=[]
        g.on('console',lambda m:g.errs.append(m.text) if m.type=='error' else None); g.on('pageerror',lambda e:g.errs.append(str(e)))
        g.goto(U); g.wait_for_load_state('networkidle'); return g
    def snap(g,n,**k):
        g.wait_for_timeout(750); g.screenshot(path=f'{out}/{n}.png',**k)
        o=g.evaluate("document.documentElement.scrollWidth-innerWidth")
        if o>0 or g.errs: print(n,'overflow',o,g.errs)
    def want(n): return not only or n in only
    for size,(w,h) in {'d':(1440,900),'m':(390,844)}.items():
        if not want('steps-'+size): continue
        g=page(w,h,size=='m')
        for i in range(7):
            if i==5: g.locator('input[value=them]').check(force=True)
            snap(g,f'{size}-step{i+1}',full_page=size=='m')
            if i<6: g.click('[data-act=next]')
        g.click('[data-act=open]'); snap(g,f'{size}-open')
        if size=='m': g.click('.pull'); snap(g,'m-chat')
        for s in ('team','run'):
            g.click(f'.bar [data-v={s}]'); snap(g,f'{size}-{s}')
            for i in range(1,g.locator('.host nav button').count()):
                g.locator('.host nav button').nth(i).click(); snap(g,f'{size}-{s}-{i}')
    for br in ('harbor','juniper'):
        if not want(br): continue
        g=page(); g.locator(f'input[value={br}]').check(force=True)
        for i in range(6):
            g.click('[data-act=next]')
            if i==1: snap(g,f'{br}-look')
        g.click('[data-act=open]'); snap(g,f'{br}-store'); g.click('.pull')
        g.click('.bar [data-v=team]'); snap(g,f'{br}-team')
        for i in (1,2): g.locator('.host nav button').nth(i).click(); snap(g,f'{br}-team-{i}')
    b.close()
