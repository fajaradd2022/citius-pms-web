"""Konversi export html-tailwind pen.dev -> komponen React (Next.js App Router + Tailwind v4).

python tools/pen-export/convert.py tools/pen-export/html tools/pen-export/proto-hotspots.json tools/pen-export/map.json .

PERINGATAN: menghapus & menulis ulang src/screens/ dan src/app/(screens)/.
"""
import sys, os, re, json, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding='utf-8')
from tree import parse, walk
from cls import conv, color

HTML, HOT, MAP, PROJ = sys.argv[1:5]
SCREENS = json.load(open(HOT, encoding='utf-8'))
M = json.load(open(MAP, encoding='utf-8'))
ALL, R, OV = M['ALL'], M['R'], M['OV']
BY = {s['code']: s for s in SCREENS}

GROUPS = {
    'cd': ('customer-desktop', 'Desktop · Customer'),
    'td': ('tim-desktop', 'Desktop · Tim'),
    'cm': ('customer-mobile', 'Mobile · Customer'),
    'tm': ('tim-mobile', 'Mobile · Tim'),
    'sa': ('superadmin-mobile', 'Mobile · Super Admin'),
    'pp': ('popup', 'Pop-up & State'),
}
PAGE_OF = {'cd': '01 Desktop Customer', 'td': '02 Desktop Tim', 'cm': '03 Mobile Customer',
           'tm': '04 Mobile Tim', 'sa': '04b Mobile Super Admin', 'pp': '05 Pop-up'}

CUSTOMER_SIDEBAR_CLASS = "w-[240.5px] shrink-0 self-stretch flex flex-col gap-[20px] py-[20px] px-[16px] items-start bg-surface border-r border-line -mr-[0.5px]"
TIM_SIDEBAR_CLASS = "w-[248px] shrink-0 self-stretch flex flex-col gap-[20px] py-[20px] px-[14px] items-start bg-ink"
TAB_BAR_AREA_CLASS = "w-full h-fit shrink-0 flex pt-[8px] px-[16px] pb-[20px] items-start"
STATUS_BAR_CLASS = "w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center"
CUSTOMER_TABS = ['Beranda', 'Tiket', 'MoU', 'UAT']
TIM_TABS = ['Dashboard', 'Tugas', 'Tiket', 'Board']
CUSTOMER_NAV = ['Beranda', 'Tiket', 'MoU', 'UAT', 'Rilis', 'Laporan', 'Akun']
TIM_NAV = ['Dashboard', 'Tugas Saya', 'Inbox Tiket', 'Board', 'MoU', 'Kredit', 'Release', 'Laporan', 'Master Data', 'Pengaturan', 'Audit Log']

def route(code): return '/' + code.lower()
def pascal(s): return ''.join(w[0].upper() + w[1:] for w in re.findall(r'[A-Za-z0-9]+', s))
def comp_name(s): return pascal(s['name'])
def icon_comp(n): return pascal(n) + 'Icon'

# ---------- link mapping (port dari prototype/index.html) ----------
NORM = [(r'^Row \d+$', 'Row #'), (r'^(Card|Ticket Card|Ticket) C-.*$', 'Ticket*'), (r'^MoU Card .*$', 'MoUCard*'),
        (r'^UAT (Card|Done) .*$', 'UATCard*'), (r'^User (?!Box$).*$', 'UserRow*'), (r'^Notif .*$', 'Notif*'),
        (r'^SLA C-.*$', 'SLA*'), (r'^Action .*$', 'Action*'), (r'^Ledger .*$', 'Ledger*')]
def norm(n):
    for p, r in NORM: n = re.sub(p, r, n)
    return n
def target(s, name):
    n = norm(name); o = OV.get(s['code'], {})
    if name in o: t = o[name]
    elif n in o: t = o[n]
    else:
        r = R.get(s['g'], {})
        t = r[name] if name in r else r[n] if n in r else ALL.get(name)
    if t == 'MENU': t = 'SA-M00' if s['g'] == 'sa' else 'T-M08'
    if t and t != 'back' and t not in BY: t = None
    if t == s['code']: t = None
    return t

LABELS = {'bell': 'Notifikasi', 'trash-2': 'Hapus', 'pencil': 'Ubah', 'eye': 'Lihat', 'more': 'Menu lainnya',
          'ellipsis': 'Menu lainnya', 'ellipsis-vertical': 'Menu lainnya', 'rotate-ccw': 'Pulihkan', 'send': 'Kirim',
          'paperclip': 'Lampirkan file', 'plus': 'Tambah', 'funnel': 'Filter', 'file-text': 'Dokumen', 'search': 'Cari',
          'camera': 'Ambil foto', 'copy': 'Salin', 'check-check': 'Tandai semua dibaca', 'x': 'Tutup', 'close': 'Tutup',
          'message-circle': 'Diskusi', 'import': 'Import'}
BTN_RE = re.compile(r'^(Button |Icon Button|Header Btn|Btn |FAB |Chip |Tab |Item |Menu )')
DISPLAY = {'flex', 'grid', 'block', 'inline-flex', 'inline-block', 'hidden', 'contents'}

def jtext(t):
    if re.search(r'[{}<>&]', t) or t != t.strip() or t == '':
        return '{%s}' % json.dumps(t, ensure_ascii=False)
    return t

def comment(name):
    return '{/* %s */}' % name.replace('*/', '* /')

def find(n, pred):
    for x, d in walk(n):
        if pred(x): return x

def texts(n):
    return [re.sub(r'\s*\n\s*', ' ', x.text).strip() for x, d in walk(n) if x.tag == '#text']

def has_bg(n, hexes):
    return any(c in n.cls for c in ['bg-[#%s]' % h for h in hexes])

WARN = []

def extra(cls, default):
    d = default.split()
    if not set(d) <= set(cls): return None
    return ' '.join(c for c in cls if c not in d)

class Screen:
    def __init__(self, s):
        self.s = s; self.g = s['g']
        self.hs = {h[0] for h in s['hs']}
        self.icons = set(); self.link = False; self.back = False; self.layout = {}
        self.desktop = s['w'] > 420

    # ---- shared component substitution ----
    def shared(self, n, ind):
        sp = ' ' * ind; g = self.g
        if n.name == 'Sidebar' and g in ('cd', 'td'):
            nav = find(n, lambda x: x.name == 'Nav')
            items = [k for k in nav.kids if k.tag == 'div']
            labels = [k.name[4:] for k in items]
            expect = CUSTOMER_NAV if g == 'cd' else TIM_NAV
            if labels != expect:
                WARN.append('%s: Sidebar nav berbeda %s' % (self.s['code'], labels)); return None
            act = [k.name[4:] for k in items if has_bg(k, ['FEE2E2', '1F2937'])]
            cls = [('self-stretch' if re.fullmatch(r'h-(\[[0-9.]+px\]|full)', c) else c) for c in conv(n.cls)]
            default = CUSTOMER_SIDEBAR_CLASS if g == 'cd' else TIM_SIDEBAR_CLASS
            props = []
            if act: props.append('active="%s"' % act[0])
            if g == 'td':
                ub = find(n, lambda x: x.name == 'User Box')
                t = texts(ub)
                if t[0] != 'SR':
                    av = find(ub, lambda x: x.name.startswith('Avatar'))
                    avc = next(c for c in conv(av.cls) if c.startswith('bg-'))
                    props.append('user={{ initials: %s, name: %s, role: %s, avatarClass: %s }}' % tuple(json.dumps(v, ensure_ascii=False) for v in (t[0], t[1], t[2], avc)))
                if any(c.startswith('[outline') for c in ub.cls): props.append('highlightUser')
            ex = extra(cls, default)
            if ex is None: WARN.append('%s: Sidebar root berbeda' % self.s['code']); return None
            if ex: props.append('className="%s"' % ex)
            comp = 'CustomerSidebar' if g == 'cd' else 'TimSidebar'
            self.layout[comp] = 'CustomerSidebar' if g == 'cd' else 'TimSidebar'
            return [sp + '<%s%s />' % (comp, ''.join(' ' + p for p in props))]
        if n.name == 'Tab Bar Area' and g in ('cm', 'tm'):
            bar = find(n, lambda x: x.name == 'Tab Bar')
            tabs = [k for k in bar.kids if k.tag == 'div']
            labels = [k.name[4:] for k in tabs]
            if labels != (CUSTOMER_TABS if g == 'cm' else TIM_TABS):
                WARN.append('%s: Tab bar berbeda %s' % (self.s['code'], labels)); return None
            act = [k.name[4:] for k in tabs if has_bg(k, ['FEE2E2'])]
            cls = conv(n.cls); props = []
            if act: props.append('active="%s"' % act[0])
            ex = extra(cls, TAB_BAR_AREA_CLASS)
            if ex is None: WARN.append('%s: Tab bar root berbeda' % self.s['code']); return None
            if ex: props.append('className="%s"' % ex)
            comp = 'CustomerTabBar' if g == 'cm' else 'TimTabBar'
            self.layout[comp] = 'MobileTabBar'
            return [sp + '<%s%s />' % (comp, ''.join(' ' + p for p in props))]
        if n.name == 'Status Bar' and g in ('cm', 'tm', 'sa'):
            clock = n.kids[0] if n.kids else None
            if clock is None or 'text-[#111827]' not in clock.cls:
                WARN.append('%s: Status bar varian lain' % self.s['code']); return None
            cls = conv(n.cls)
            ex = extra(cls, STATUS_BAR_CLASS)
            if ex is None: WARN.append('%s: Status bar root berbeda' % self.s['code']); return None
            props = ' className="%s"' % ex if ex else ''
            self.layout['StatusBar'] = 'StatusBar'
            return [sp + '<StatusBar%s />' % props]
        return None

    def el(self, n, ind, depth, inter, root=False):
        sp = ' ' * ind
        if n.tag == '#text':
            return [sp + jtext(re.sub(r'\s*\n\s*', ' ', n.text).strip())]
        if n.tag == 'br':
            return [sp + '<br />']
        if n.tag == 'svg':
            ic = icon_comp(n.attrs['data-icon-name']); self.icons.add(ic)
            cls = conv(n.cls)
            fill = n.kids[0].attrs.get('fill') if n.kids else None
            if fill and fill.startswith('#'): cls.append('text-' + color(fill, 'text'))
            return [sp + '<%s className="%s" />' % (ic, ' '.join(cls))]
        if not root:
            sh = self.shared(n, ind)
            if sh is not None: return sh
        cls = conv(n.cls)
        if root and self.desktop and 'h-fit' in cls:
            cls.append('min-h-screen')
        is_text = n.kids and all(k.tag in ('#text', 'br') for k in n.kids)
        tag, attrs, child_inter = 'div', '', inter
        if not inter and not root:
            t = target(self.s, n.name) if n.name in self.hs else None
            label = None
            if not any(texts(n)):
                label = re.sub(r'^(Icon Button|Header Btn|Btn|Button|FAB)\s*', '', n.name).strip() or None
                if label: label = LABELS.get(label.lower(), label)
            if t == 'back':
                tag = 'BackButton'; self.back = True
                attrs = ''
                if label: attrs += ' aria-label="%s"' % ('Kembali' if 'arrow' in label or 'Kembali' in label else label)
                child_inter = True
            elif t:
                tag = 'Link'; self.link = True
                attrs = ' href="%s"' % route(t)
                if label: attrs += ' aria-label="%s"' % label
                child_inter = True
            elif BTN_RE.match(n.name):
                tag = 'button'; attrs = ' type="button"'
                if label: attrs += ' aria-label="%s"' % label
                child_inter = True
            if tag == 'Link' and not (set(cls) & DISPLAY): cls.insert(0, 'block')
            if tag in ('button', 'BackButton') and not any(c in cls for c in ('text-center', 'text-right')):
                cls.append('text-left')
        ca = ' className="%s"' % ' '.join(cls) if cls else ''
        if not n.kids:
            return [sp + '<%s%s%s />' % (tag, attrs, ca)]
        if is_text:
            parts = [k for k in n.kids]
            tx = ' '.join(texts(n))
            extra = n.name[len(tx):].strip() if n.name.startswith(tx) and tx else ''
            if extra and all(ord(ch) > 0x2000 for ch in extra.replace(' ', '')):
                parts = None; inner = jtext(n.name)
            if parts is not None and len(parts) == 1:
                inner = jtext(re.sub(r'\s*\n\s*', ' ', parts[0].text).strip())
            if parts is None or len(parts) == 1:
                return [sp + '<%s%s%s>%s</%s>' % (tag, attrs, ca, inner, tag)]
            out = [sp + '<%s%s%s>' % (tag, attrs, ca)]
            for k in parts: out += self.el(k, ind + 2, depth + 1, child_inter)
            return out + [sp + '</%s>' % tag]
        out = [sp + '<%s%s%s>' % (tag, attrs, ca)]
        for k in n.kids:
            if k.tag == 'div' and 1 <= depth + 1 <= 2 and any(kk.tag != '#text' for kk in k.kids) \
                    and not (k.name == 'Sidebar' or k.name in ('Tab Bar Area', 'Status Bar')):
                out.append(' ' * (ind + 2) + comment(k.name))
            out += self.el(k, ind + 2, depth + 1, child_inter)
        return out + [sp + '</%s>' % tag]

    def render(self, root):
        body = self.el(root, 4, 0, False, root=True)
        s = self.s
        imp = []
        if self.link: imp.append('import Link from "next/link";')
        if self.icons: imp.append('import { %s } from "lucide-react";' % ', '.join(sorted(self.icons)))
        if self.back: imp.append('import { BackButton } from "@/components/BackButton";')
        mods = {}
        for comp, mod in sorted(self.layout.items()): mods.setdefault(mod, []).append(comp)
        for mod, comps in sorted(mods.items()):
            imp.append('import { %s } from "@/components/layout/%s";' % (', '.join(sorted(comps)), mod))
        code, title = s['code'], s['name'][len(s['code']):].strip()
        head = ['/**',
                ' * %s · %s' % (code, title),
                ' * Sumber: design-mockup-dssp.pen › %s (node %s), %dx%d px.' % (PAGE_OF[s['g']], s['id'], s['w'], s['h']),
                ' * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).',
                ' */']
        return '\n'.join(imp + [''] + head + ['export default function %s() {' % comp_name(s), '  return ('] + body + ['  );', '}', ''])


def main():
    src = os.path.join(PROJ, 'src')
    for d in ['screens', os.path.join('app', '(screens)')]:
        p = os.path.join(src, d)
        if os.path.isdir(p): shutil.rmtree(p)
    reg = []
    for s in SCREENS:
        root = parse(os.path.join(HTML, s['id'] + '.html'))
        sc = Screen(s)
        tsx = sc.render(root)
        folder = GROUPS[s['g']][0]
        os.makedirs(os.path.join(src, 'screens', folder), exist_ok=True)
        open(os.path.join(src, 'screens', folder, comp_name(s) + '.tsx'), 'w', encoding='utf-8', newline='\n').write(tsx)
        rdir = os.path.join(src, 'app', '(screens)', s['code'].lower())
        os.makedirs(rdir, exist_ok=True)
        kind = 'desktop' if s['w'] > 420 else 'mobile'
        title = s['name'][len(s['code']):].strip()
        page = '\n'.join([
            'import type { Metadata } from "next";',
            'import { ScreenFrame } from "@/components/ScreenFrame";',
            'import Screen from "@/screens/%s/%s";' % (folder, comp_name(s)),
            '',
            'export const metadata: Metadata = { title: %s };' % json.dumps('%s %s' % (s['code'], title), ensure_ascii=False),
            '',
            'export default function Page() {',
            '  return (',
            '    <ScreenFrame code="%s" kind="%s">' % (s['code'], kind),
            '      <Screen />',
            '    </ScreenFrame>',
            '  );',
            '}', ''])
        open(os.path.join(rdir, 'page.tsx'), 'w', encoding='utf-8', newline='\n').write(page)
        reg.append({'code': s['code'], 'title': title, 'group': s['g'], 'href': route(s['code']),
                    'kind': kind, 'width': s['w'], 'height': s['h'], 'file': 'src/screens/%s/%s.tsx' % (folder, comp_name(s))})
    ts = ['// Dihasilkan otomatis oleh skrip konversi - daftar semua layar mockup.',
          'export type ScreenGroup = %s;' % ' | '.join('"%s"' % g for g in GROUPS),
          '',
          'export type ScreenInfo = {',
          '  code: string;', '  title: string;', '  group: ScreenGroup;', '  href: string;',
          '  kind: "desktop" | "mobile";', '  width: number;', '  height: number;', '  file: string;', '};', '',
          'export const GROUP_LABEL: Record<ScreenGroup, string> = %s;' % json.dumps({g: v[1] for g, v in GROUPS.items()}, ensure_ascii=False, indent=2),
          '',
          'export const SCREENS: ScreenInfo[] = %s;' % json.dumps(reg, ensure_ascii=False, indent=2), '']
    open(os.path.join(src, 'lib', 'screens.ts'), 'w', encoding='utf-8', newline='\n').write('\n'.join(ts))
    print('screens', len(reg))
    for w in WARN: print('WARN', w)

main()
