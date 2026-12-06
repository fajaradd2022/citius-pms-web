import html.parser, json, re
VOID={'br','path'}
class N:
    __slots__=('tag','attrs','kids','text','parent')
    def __init__(s,tag,attrs,parent):
        s.tag=tag;s.attrs=dict(attrs);s.kids=[];s.text=None;s.parent=parent
    @property
    def name(s): return s.attrs.get('data-pencil-name','')
    @property
    def cls(s): return s.attrs.get('class','').split()
class P(html.parser.HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.root=N('#root',[],None); s.cur=s.root
    def handle_starttag(s,tag,attrs):
        n=N(tag,attrs,s.cur); s.cur.kids.append(n)
        if tag not in VOID: s.cur=n
    def handle_startendtag(s,tag,attrs):
        s.cur.kids.append(N(tag,attrs,s.cur))
    def handle_endtag(s,tag):
        if tag in VOID: return
        s.cur=s.cur.parent
    def handle_data(s,d):
        if d.strip():
            t=N('#text',[],s.cur); t.text=d; s.cur.kids.append(t)
def parse(path):
    p=P(); p.feed(open(path,encoding='utf-8').read()); 
    return [k for k in p.root.kids if k.tag!='#text'][0]
def walk(n,d=0):
    yield n,d
    for k in n.kids: yield from walk(k,d+1)
